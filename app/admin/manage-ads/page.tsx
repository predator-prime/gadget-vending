'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowLeft, Trash2, ExternalLink, CheckSquare, Square, CheckCheck, 
  X, Phone, MessageCircle, ShieldCheck, ChevronLeft, ChevronRight, Maximize2, Heart, 
  Edit3, Upload, Plus, Loader2 
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function ManageAdsPage() {
  const [adsList, setAdsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  // Side Drawer Details States
  const [selectedAd, setSelectedAd] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // Edit Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    condition: '',
    price: '',
    brand: '',
    ram: '',
    storage: '',
    processor: '',
    os: '',
    screen_size: '',
    phone: '',
    description: '',
  });
  const [editImages, setEditImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Touch swipe tracking refs for drawer images
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const minSwipeDistance = 50;

  // Fetch ads on mount
  const fetchAds = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAdsList(data || []);
    } catch (err) {
      console.error('Error fetching ads:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAds();
  }, []);

  // Open details drawer
  const handleViewAd = (ad: any) => {
    setSelectedAd(ad);
    setActiveImageIndex(0);
    setIsDrawerOpen(true);
    
    // Check favorites
    try {
      const savedFavs: string[] = JSON.parse(localStorage.getItem('favorites') || '[]');
      setIsFavorite(savedFavs.includes(String(ad.id)));
    } catch (e) {
      console.error(e);
    }
  };

  // Close drawer
  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedAd(null);
    setIsModalOpen(false);
    setIsEditModalOpen(false);
  };

  // Open Edit Modal & Populate Form
  const handleOpenEdit = (ad: any) => {
    setSelectedAd(ad);
    setEditForm({
      title: ad.title || '',
      category: ad.category || ad.type || '',
      condition: ad.condition || '',
      price: ad.price ? String(ad.price) : '',
      brand: ad.brand || '',
      ram: ad.ram || '',
      storage: ad.storage || '',
      processor: ad.processor || '',
      os: ad.os || '',
      screen_size: ad.screen_size || '',
      phone: ad.phone || '',
      description: ad.description || '',
    });
    setEditImages(ad.images && ad.images.length > 0 ? ad.images : (ad.image_url ? [ad.image_url] : []));
    setIsEditModalOpen(true);
  };

  // Handle Edit Form Input Change
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  // Handle Image Upload during Edit
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploadingImage(true);
      const uploadedUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
        const filePath = `ads-images/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('ads-bucket')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('ads-bucket')
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }

      setEditImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      console.error('Error uploading image:', err);
      alert('Failed to upload image. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  // Remove Image from Edit List
  const handleRemoveEditImage = (indexToRemove: number) => {
    setEditImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit Ad Update
  const handleUpdateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAd) return;

    try {
      setIsUpdating(true);

      const payload = {
        title: editForm.title,
        category: editForm.category,
        condition: editForm.condition,
        price: editForm.price ? parseFloat(editForm.price) : null,
        brand: editForm.brand || null,
        ram: editForm.ram || null,
        storage: editForm.storage || null,
        processor: editForm.processor || null,
        os: editForm.os || null,
        screen_size: editForm.screen_size || null,
        phone: editForm.phone || null,
        description: editForm.description || null,
        images: editImages,
        image_url: editImages[0] || null,
      };

      const { data, error } = await supabase
        .from('ads')
        .update(payload)
        .eq('id', selectedAd.id)
        .select()
        .single();

      if (error) throw error;

      setAdsList((prev) => prev.map((item) => (item.id === selectedAd.id ? data : item)));
      setSelectedAd(data);
      setIsEditModalOpen(false);
      alert('Ad updated successfully!');
    } catch (err) {
      console.error('Failed to update ad:', err);
      alert('Failed to update ad. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Favorite toggle inside drawer
  const toggleFavorite = () => {
    if (!selectedAd) return;
    try {
      const savedFavs: string[] = JSON.parse(localStorage.getItem('favorites') || '[]');
      let updatedFavs: string[];
      const stringId = String(selectedAd.id);

      if (isFavorite) {
        updatedFavs = savedFavs.filter((itemId: string) => itemId !== stringId);
        setIsFavorite(false);
      } else {
        updatedFavs = [...savedFavs, stringId];
        setIsFavorite(true);
      }

      localStorage.setItem('favorites', JSON.stringify(updatedFavs));
      window.dispatchEvent(new Event('favoritesUpdated'));
      window.dispatchEvent(new Event('storage'));
    } catch (error) {
      console.error('Failed to update favorites:', error);
    }
  };

  const images = selectedAd?.images && selectedAd.images.length > 0 
    ? selectedAd.images 
    : (selectedAd?.image_url ? [selectedAd.image_url] : []);

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > minSwipeDistance) {
      setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    } else if (distance < -minSwipeDistance) {
      setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      if (prev) setSelectedIds([]);
      return !prev;
    });
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === adsList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(adsList.map((ad) => ad.id));
    }
  };

  const handleDeleteSelected = async (idsToDelete: string[]) => {
    if (idsToDelete.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${idsToDelete.length} selected ad(s)?`)) return;

    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('ads')
        .delete()
        .in('id', idsToDelete);

      if (error) throw error;

      setAdsList((prev) => prev.filter((ad) => !idsToDelete.includes(ad.id)));
      setSelectedIds([]);
      setIsSelectionMode(false);
      if (selectedAd && idsToDelete.includes(selectedAd.id)) {
        closeDrawer();
      }
    } catch (err) {
      console.error('Failed to delete ads:', err);
      alert('Failed to delete the selected ads. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const isAllSelected = adsList.length > 0 && selectedIds.length === adsList.length;

  const rawPhone = selectedAd?.phone || '+2348000000000';
  const whatsappNumber = '2349032799667';
  const whatsappMessage = selectedAd 
    ? encodeURIComponent(`Hello, I am interested in your listing: ${selectedAd.title} (₦${Number(selectedAd.price || 0).toLocaleString()})`)
    : '';

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6 lg:p-8 relative">
      <div className="max-w-6xl mx-auto">
        
        <div className="mb-4 sm:mb-6">
          <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 font-medium">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Manage All Gadget Ads</h1>
              <span className="text-sm text-gray-500">Total Listings: {adsList.length}</span>
            </div>

            <div className="flex items-center gap-3">
              {adsList.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectionMode}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                    isSelectionMode 
                      ? 'bg-gray-200 text-gray-800 border-gray-300' 
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <CheckCheck className="w-4 h-4 text-blue-600" />
                  {isSelectionMode ? 'Cancel Select' : 'Select'}
                </button>
              )}

              {isSelectionMode && selectedIds.length > 0 && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-semibold text-red-700">
                    {selectedIds.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteSelected(selectedIds)}
                    disabled={isDeleting}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {isDeleting ? 'Deleting...' : 'Delete Selected'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg text-sm">
              Failed to load ads. Please check your database connection.
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500 animate-pulse">
              Loading listings...
            </div>
          ) : adsList.length === 0 ? (
            <p className="text-sm text-gray-500">No ads available to manage. Go create one!</p>
          ) : (
            <>
              {/* Desktop View Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <th className="py-3 px-4 w-20">Image</th>
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Condition</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Date Posted</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                      {isSelectionMode && (
                        <th className="py-3 px-4 text-right w-12">
                          <button
                            type="button"
                            onClick={toggleSelectAll}
                            className="text-gray-500 hover:text-gray-900 cursor-pointer inline-flex items-center justify-end w-full"
                            title={isAllSelected ? "Deselect All" : "Select All"}
                          >
                            {isAllSelected ? (
                              <CheckSquare className="w-4 h-4 text-blue-600" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-sm">
                    {adsList.map((ad: any) => {
                      const isSelected = selectedIds.includes(ad.id);
                      const thumb = ad.images?.[0] || ad.image_url;

                      return (
                        <tr key={ad.id} className={`hover:bg-gray-50 group ${isSelected ? 'bg-blue-50/40' : ''}`}>
                          <td className="py-3 px-4">
                            <div 
                              onClick={() => handleViewAd(ad)}
                              className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 cursor-pointer border border-gray-200 shadow-xs"
                            >
                              {thumb ? (
                                <Image src={thumb} alt={ad.title} fill className="object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[9px] text-gray-400 text-center px-1">No Image</div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-medium text-gray-900">
                            <button
                              type="button"
                              onClick={() => handleViewAd(ad)}
                              className="hover:text-blue-600 flex items-center gap-1.5 transition-colors text-left cursor-pointer"
                            >
                              {ad.title}
                              <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 flex-shrink-0" />
                            </button>
                          </td>
                          <td className="py-3 px-4 text-gray-600 capitalize">{ad.category || ad.type || 'N/A'}</td>
                          <td className="py-3 px-4 text-gray-600">
                            <span className="px-2 py-1 text-xs font-medium bg-gray-100 rounded-full">
                              {ad.condition || 'N/A'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-semibold">
                            {ad.price ? `₦${Number(ad.price).toLocaleString()}` : 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-gray-500">
                            {ad.created_at ? new Date(ad.created_at).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(ad)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                              title="Edit Ad"
                            >
                              <Edit3 size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleViewAd(ad)}
                              className="inline-flex items-center px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                            >
                              View
                            </button>
                          </td>
                          {isSelectionMode && (
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => toggleSelectOne(ad.id)}
                                className="text-gray-400 hover:text-gray-700 cursor-pointer inline-flex items-center justify-end w-full"
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-blue-600" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Layout */}
              <div className="block md:hidden space-y-3">
                {isSelectionMode && (
                  <div className="flex items-center justify-between bg-gray-100 p-2.5 rounded-xl text-xs font-medium text-gray-700 mb-2">
                    <span>Select All Items</span>
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-blue-600 cursor-pointer flex items-center gap-1 font-semibold"
                    >
                      {isAllSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                      {isAllSelected ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                )}

                {adsList.map((ad: any) => {
                  const isSelected = selectedIds.includes(ad.id);
                  const thumb = ad.images?.[0] || ad.image_url;

                  return (
                    <div 
                      key={ad.id} 
                      className={`p-3.5 rounded-2xl border transition-all bg-white relative flex gap-3 items-center ${
                        isSelected ? 'border-blue-500 bg-blue-50/30 ring-1 ring-blue-500' : 'border-gray-200 shadow-xs'
                      }`}
                    >
                      {isSelectionMode && (
                        <button
                          type="button"
                          onClick={() => toggleSelectOne(ad.id)}
                          className="text-gray-400 hover:text-blue-600 flex-shrink-0 cursor-pointer p-1"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-5 h-5 text-blue-600" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-300" />
                          )}
                        </button>
                      )}

                      <div 
                        onClick={() => handleViewAd(ad)}
                        className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 cursor-pointer"
                      >
                        {thumb ? (
                          <Image src={thumb} alt={ad.title} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">No Image</div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => handleViewAd(ad)}>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[10px] font-bold text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded-full truncate">
                            {ad.category || ad.type || 'Gadget'}
                          </span>
                          {ad.condition && (
                            <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full truncate">
                              {ad.condition}
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-sm text-gray-900 truncate">{ad.title}</h3>
                        <div className="text-xs font-extrabold text-blue-600 mt-0.5">
                          {ad.price ? `₦${Number(ad.price).toLocaleString()}` : 'N/A'}
                        </div>
                      </div>

                      {!isSelectionMode && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(ad)}
                            className="p-2 text-gray-500 hover:text-blue-600 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
                            title="Edit Ad"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewAd(ad)}
                            className="p-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                          >
                            <ChevronRight size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

      </div>

      {/* Side Drawer Details */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto transform transition-transform duration-300">
            
            <div className="sticky top-0 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between z-20">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  Listing Details
                </span>
                {selectedAd && (
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(selectedAd)}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-gray-900 hover:bg-gray-800 text-white rounded-full text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Edit3 size={12} /> Edit Listing
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="p-2 text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-full transition-all cursor-pointer"
                aria-label="Close drawer"
              >
                <X size={18} />
              </button>
            </div>

            {selectedAd && (
              <div className="p-4 sm:p-6 space-y-6 flex-1">
                
                <div className="space-y-3 w-full">
                  <div 
                    onClick={() => images.length > 0 && setIsModalOpen(true)}
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={onTouchEnd}
                    className="relative aspect-square rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 group cursor-pointer shadow-sm"
                  >
                    {images.length > 0 ? (
                      <>
                        <Image 
                          src={images[activeImageIndex]} 
                          alt={selectedAd.title} 
                          fill 
                          className="object-cover transition-all duration-500"
                          priority
                        />
                        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                          <span className="bg-black/60 text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 backdrop-blur-md">
                            <Maximize2 size={14} /> Expand
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium text-sm">
                        No Image Available
                      </div>
                    )}

                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite();
                      }}
                      className={`absolute top-3 right-3 p-2.5 rounded-full transition-all cursor-pointer z-20 shadow-md ${
                        isFavorite 
                          ? 'bg-red-500 text-white hover:bg-red-600' 
                          : 'bg-white/80 backdrop-blur-md text-gray-700 hover:bg-white'
                      }`}
                    >
                      <Heart size={16} className={isFavorite ? 'fill-current' : ''} />
                    </button>

                    {images.length > 1 && (
                      <>
                        <button 
                          type="button"
                          onClick={prevImage}
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-2 rounded-full transition-all opacity-80 cursor-pointer z-10 shadow-md"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button 
                          type="button"
                          onClick={nextImage}
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-2 rounded-full transition-all opacity-80 cursor-pointer z-10 shadow-md"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </>
                    )}
                  </div>

                  {images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                      {images.map((img: string, idx: number) => (
                        <button 
                          key={idx}
                          onClick={() => setActiveImageIndex(idx)}
                          className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${activeImageIndex === idx ? 'border-blue-600 scale-105 shadow-sm' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        >
                          <Image src={img} alt={`Thumb ${idx}`} fill className="object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
                      {selectedAd.category || selectedAd.type}
                    </span>
                    {selectedAd.condition && (
                      <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                        {selectedAd.condition}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-black text-gray-900">{selectedAd.title}</h2>
                  
                  <div className="text-xl sm:text-2xl font-extrabold text-blue-600">
                    ₦{Number(selectedAd.price || 0).toLocaleString()}
                  </div>

                  {/* Specifications Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                    {selectedAd.brand && (
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Brand</span>
                        <span className="font-bold text-xs sm:text-sm text-gray-800">{selectedAd.brand}</span>
                      </div>
                    )}
                    {selectedAd.ram && (
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">RAM</span>
                        <span className="font-bold text-xs sm:text-sm text-gray-800">{selectedAd.ram}</span>
                      </div>
                    )}
                    {selectedAd.storage && (
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Storage</span>
                        <span className="font-bold text-xs sm:text-sm text-gray-800">{selectedAd.storage}</span>
                      </div>
                    )}
                    {selectedAd.processor && (
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Processor</span>
                        <span className="font-bold text-xs sm:text-sm text-gray-800">{selectedAd.processor}</span>
                      </div>
                    )}
                    {selectedAd.os && (
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">OS</span>
                        <span className="font-bold text-xs sm:text-sm text-gray-800">{selectedAd.os}</span>
                      </div>
                    )}
                    {selectedAd.screen_size && (
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Screen Size</span>
                        <span className="font-bold text-xs sm:text-sm text-gray-800">{selectedAd.screen_size}</span>
                      </div>
                    )}
                  </div>

                  {selectedAd.description && (
                    <div className="pt-2">
                      <h4 className="text-xs font-bold uppercase text-gray-400 mb-1">Description</h4>
                      <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                        {selectedAd.description}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 border-t border-gray-100 space-y-2.5">
                    <a
                      href={`tel:${rawPhone}`}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Phone size={16} /> Call Seller ({rawPhone})
                    </a>
                    <a
                      href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <MessageCircle size={16} /> Chat on WhatsApp
                    </a>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
                    <span>ID: #{selectedAd.id}</span>
                    <span>Posted: {new Date(selectedAd.created_at).toLocaleDateString()}</span>
                  </div>

                </div>

              </div>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      {isModalOpen && images.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 p-2 rounded-full bg-white/10 transition-colors z-50 cursor-pointer"
          >
            <X size={24} />
          </button>
          
          <div className="relative w-full max-w-4xl aspect-square sm:aspect-video flex items-center justify-center">
            <Image
              src={images[activeImageIndex]}
              alt={selectedAd?.title || 'Fullscreen Preview'}
              fill
              className="object-contain"
            />
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-colors cursor-pointer"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-colors cursor-pointer"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </div>
      )}

      {/* Edit Listing Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl my-8 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white sticky top-0 z-10">
              <h2 className="font-bold text-gray-900 text-lg">Edit Listing</h2>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateAd} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={editForm.title}
                  onChange={handleEditChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Category</label>
                  <input
                    type="text"
                    name="category"
                    value={editForm.category}
                    onChange={handleEditChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Condition</label>
                  <select
                    name="condition"
                    value={editForm.condition}
                    onChange={handleEditChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
                  >
                    <option value="">Select Condition</option>
                    <option value="Brand New">Brand New</option>
                    <option value="Used">Used</option>
                    <option value="Refurbished">Refurbished</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Price (₦)</label>
                  <input
                    type="number"
                    name="price"
                    value={editForm.price}
                    onChange={handleEditChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Brand</label>
                  <input
                    type="text"
                    name="brand"
                    value={editForm.brand}
                    onChange={handleEditChange}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">RAM</label>
                  <input
                    type="text"
                    name="ram"
                    value={editForm.ram}
                    onChange={handleEditChange}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Storage</label>
                  <input
                    type="text"
                    name="storage"
                    value={editForm.storage}
                    onChange={handleEditChange}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={editForm.phone}
                    onChange={handleEditChange}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description</label>
                <textarea
                  name="description"
                  rows={4}
                  value={editForm.description}
                  onChange={handleEditChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              {/* Edit Form Image Manager */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Images</label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {editImages.map((imgUrl, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
                      <Image src={imgUrl} alt={`Uploaded ${idx}`} fill className="object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveEditImage(idx)}
                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}

                  <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition-colors">
                    {uploadingImage ? (
                      <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-5 h-5 text-gray-400" />
                        <span className="text-[10px] text-gray-500 mt-1 font-semibold">Add</span>
                      </>
                    )}
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}