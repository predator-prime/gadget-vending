'use client';

import { useState, useEffect, use, useRef } from 'react';
import Image from 'next/image';
import { ArrowLeft, Phone, MessageCircle, ShieldCheck, ChevronLeft, ChevronRight, X, Maximize2, Heart } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ProductDetails({ params }: { params: Promise<{ category: string, id: string }> }) {
  const { category, id } = use(params);
  
  const [ad, setAd] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // Touch swipe tracking refs
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const minSwipeDistance = 50;

  useEffect(() => {
    async function fetchAdDetails() {
      if (!id) return;
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('ads')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (error) {
          console.error('Supabase fetch error:', error);
          throw error;
        }
        setAd(data);

        // Check if item ID is in localStorage favorites
        if (data) {
          const savedFavs: string[] = JSON.parse(localStorage.getItem('favorites') || '[]');
          setIsFavorite(savedFavs.includes(String(data.id)));
        }
      } catch (err) {
        console.error('Error fetching ad details:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchAdDetails();
  }, [id]);

  const toggleFavorite = () => {
    if (!ad) return;
    try {
      const savedFavs: string[] = JSON.parse(localStorage.getItem('favorites') || '[]');
      let updatedFavs: string[];
      const stringId = String(ad.id);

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

  // Gather all images (supporting both array `images` column or single `image_url`)
  const images = ad?.images && ad.images.length > 0 ? ad.images : (ad?.image_url ? [ad.image_url] : []);

  // Auto-swipe (Slideshow) effect for ads with multiple images (pauses when modal is open or user interacts)
  useEffect(() => {
    if (images.length <= 1 || isModalOpen) return;

    const interval = setInterval(() => {
      setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 4000); // Changes image every 4 seconds

    return () => clearInterval(interval);
  }, [images.length, isModalOpen]);

  // Lock body scroll when modal is open for mobile stability
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isModalOpen]);

  // Keyboard navigation for desktop (Arrow keys and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!ad) return;
      if (images.length <= 1) return;

      if (e.key === 'ArrowRight') {
        setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
      } else if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ad, isModalOpen, images]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-8 animate-pulse space-y-6">
        <div className="h-96 bg-foreground/10 rounded-3xl w-full" />
        <div className="h-8 bg-foreground/10 rounded-xl w-3/4" />
        <div className="h-6 bg-foreground/10 rounded-xl w-1/4" />
      </div>
    );
  }

  if (!ad) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] px-4 text-center">
        <h2 className="text-2xl font-bold mb-2">Product not found</h2>
        <p className="text-foreground/60 mb-6">The listing you are looking for might have been removed or doesn&apos;t exist.</p>
        <Link href={`/catalog/${category}`} className="bg-primary text-white font-bold px-6 py-3 rounded-xl transition-all hover:opacity-90">
          Return to {category}
        </Link>
      </div>
    );
  }

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  // Touch Swipe Handlers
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
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    } else if (isRightSwipe) {
      setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  // WhatsApp & Phone formatting details
  const rawPhone = ad.phone || '+2349032788116';
  const whatsappNumber = '2349032788116';
  const whatsappMessage = encodeURIComponent(`Hello, I am interested in your listing: ${ad.title} (₦${Number(ad.price || 0).toLocaleString()})`);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-24 overflow-x-hidden">
      <Link href={`/catalog/${category}`} className="flex items-center text-sm font-bold text-foreground/60 mb-8 hover:text-primary transition-colors">
        <ArrowLeft size={16} className="mr-2" /> Back to {category}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        
        {/* Image Gallery */}
        <div className="space-y-4 w-full">
          <div 
            onClick={() => images.length > 0 && setIsModalOpen(true)}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            className="relative aspect-square rounded-3xl overflow-hidden border border-foreground/10 bg-foreground/5 group cursor-pointer touch-pan-y shadow-sm"
          >
            {images.length > 0 ? (
              <>
                <Image 
                  src={images[activeImageIndex]} 
                  alt={ad.title} 
                  fill 
                  className="object-cover transition-all duration-500"
                  priority
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="bg-black/60 text-white px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-2 backdrop-blur-md">
                    <Maximize2 size={16} /> Click to expand
                  </span>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-foreground/40 font-medium">
                No Image Available
              </div>
            )}

            {/* Favorite Button overlay */}
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite();
              }}
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              className={`absolute top-4 right-4 p-3 rounded-full transition-all cursor-pointer z-20 shadow-md ${
                isFavorite 
                  ? 'bg-red-500 text-white hover:bg-red-600' 
                  : 'bg-background/80 backdrop-blur-md text-foreground hover:bg-background'
              }`}
            >
              <Heart size={20} className={isFavorite ? 'fill-current' : ''} />
            </button>

            {images.length > 1 && (
              <>
                <button 
                  type="button"
                  onClick={prevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-2.5 md:p-3 rounded-full transition-all opacity-80 md:opacity-0 md:group-hover:opacity-100 cursor-pointer z-10 shadow-md"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  type="button"
                  onClick={nextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-2.5 md:p-3 rounded-full transition-all opacity-80 md:opacity-0 md:group-hover:opacity-100 cursor-pointer z-10 shadow-md"
                  aria-label="Next image"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail row */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img: string, idx: number) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${activeImageIndex === idx ? 'border-primary scale-105 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <Image src={img} alt={`Thumbnail ${idx}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Ad Information Panel */}
        <div className="space-y-6 flex flex-col justify-between w-full">
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-primary/15 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {ad.type}
              </span>
              {ad.condition && (
                <span className="bg-foreground/5 text-foreground/70 px-3 py-1 rounded-full text-xs font-semibold">
                  {ad.condition}
                </span>
              )}
            </div>

            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">{ad.title}</h1>
              <button 
                type="button"
                onClick={toggleFavorite}
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                className={`p-3 rounded-2xl transition-all cursor-pointer flex-shrink-0 border ${
                  isFavorite 
                    ? 'bg-red-500 text-white border-red-500 shadow-md' 
                    : 'bg-foreground/5 text-foreground/70 border-foreground/10 hover:border-primary/50'
                }`}
              >
                <Heart size={22} className={isFavorite ? 'fill-current' : ''} />
              </button>
            </div>
            
            <div className="text-2xl sm:text-3xl font-extrabold text-primary">
              ₦{Number(ad.price || 0).toLocaleString()}
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {ad.brand && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">Brand</span>
                  <span className="font-bold text-sm sm:text-base">{ad.brand}</span>
                </div>
              )}
              {ad.ram && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">RAM</span>
                  <span className="font-bold text-sm sm:text-base">{ad.ram}</span>
                </div>
              )}
              {ad.storage && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">Storage</span>
                  <span className="font-bold text-sm sm:text-base">{ad.storage}</span>
                </div>
              )}
              {ad.processor && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">Processor</span>
                  <span className="font-bold text-sm sm:text-base">{ad.processor}</span>
                </div>
              )}
              {ad.os && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">OS</span>
                  <span className="font-bold text-sm sm:text-base">{ad.os}</span>
                </div>
              )}
              {ad.sim_type && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">SIM Type</span>
                  <span className="font-bold text-sm sm:text-base">{ad.sim_type}</span>
                </div>
              )}
              {ad.screen_size && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">Screen Size</span>
                  <span className="font-bold text-sm sm:text-base">{ad.screen_size}</span>
                </div>
              )}
              {ad.screen_resolution && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">Resolution</span>
                  <span className="font-bold text-sm sm:text-base">{ad.screen_resolution}</span>
                </div>
              )}
              {ad.finish && (
                <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/10">
                  <span className="block text-xs text-foreground/40 font-bold uppercase tracking-wider">Finish</span>
                  <span className="font-bold text-sm sm:text-base">{ad.finish}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-foreground/10">
              <h3 className="text-sm font-bold text-foreground/50 uppercase tracking-widest mb-2">Description</h3>
              <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                {ad.description || 'No description provided for this listing.'}
              </p>
            </div>
          </div>

          {/* Action CTAs using direct phone call and WhatsApp links */}
          <div className="space-y-3 pt-6 border-t border-foreground/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a 
                href={`tel:${rawPhone}`}
                className="flex items-center justify-center gap-2 bg-foreground/5 hover:bg-foreground/10 text-foreground py-4 rounded-2xl font-bold transition-all border border-foreground/10 touch-manipulation"
              >
                <Phone size={18} className="text-primary" />
                Call Seller
              </a>
              <a 
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-green-600/20 touch-manipulation"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
            </div>
            
            <div className="flex items-center justify-center gap-2 text-xs text-foreground/40 font-medium pt-2 text-center">
              <ShieldCheck size={16} className="text-primary flex-shrink-0" />
              <span>Verified Safe Listing — Meet in a safe public place to inspect items.</span>
            </div>
          </div>

        </div>

      </div>

      {/* Fullscreen Image Modal / Lightbox */}
      {isModalOpen && images.length > 0 && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <button 
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-all cursor-pointer z-50 touch-manipulation"
            aria-label="Close lightbox"
          >
            <X size={24} />
          </button>

          <div 
            className="relative w-full max-w-4xl h-[80vh] flex items-center justify-center touch-pan-y"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <Image 
              src={images[activeImageIndex]} 
              alt={ad.title} 
              fill 
              className="object-contain"
              priority
            />

            {images.length > 1 && (
              <>
                <button 
                  type="button"
                  onClick={prevImage}
                  className="absolute left-2 sm:left-4 bg-black/60 hover:bg-black text-white p-3 sm:p-4 rounded-full transition-all cursor-pointer z-10 shadow-lg touch-manipulation"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  type="button"
                  onClick={nextImage}
                  className="absolute right-2 sm:right-4 bg-black/60 hover:bg-black text-white p-3 sm:p-4 rounded-full transition-all cursor-pointer z-10 shadow-lg touch-manipulation"
                  aria-label="Next image"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}