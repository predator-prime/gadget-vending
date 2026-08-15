'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { ChevronDown, Upload, X } from 'lucide-react';

const AD_TYPES = ['Phones', 'Laptops', 'Powerbanks', 'Screens', 'Audio', 'Others'];
const CONDITIONS = ['New', 'Used - Like New', 'Used - Good'];
const RAM_OPTIONS = ['512MB', '1GB', '2GB', '3GB', '4GB', '6GB', '8GB', '12GB', '16GB', '24GB', '32GB', '64GB'];
const STORAGE_OPTIONS = ['64GB', '128GB', '256GB', '512GB', '1TB', '2TB', '4TB', '8TB'];
const FINISH_OPTIONS = ['Space Gray', 'Silver', 'Midnight', 'Starlight', 'Matte Black', 'Gold', 'Other'];
const SIM_TYPE_OPTIONS = ['Single SIM', 'Dual SIM', 'eSIM + Physical SIM', 'Dual eSIM', 'Other'];
const OS_OPTIONS = ['iOS', 'Android', 'Windows', 'macOS', 'ChromeOS', 'Linux', 'Other'];

const SCREEN_SIZE_OPTIONS = [
  '4.7 inches', '5.4 inches', '5.8 inches', '6.1 inches', '6.2 inches', 
  '6.5 inches', '6.6 inches', '6.7 inches', '6.8 inches', '11 inches', 
  '12.9 inches', '13.3 inches', '14 inches', '15.6 inches', '16 inches', 
  '17.3 inches', '24 inches', '27 inches', '32 inches', 'Other'
];

const SCREEN_RESOLUTION_OPTIONS = [
  'HD (1280 x 720)',
  'Full HD / 1080p (1920 x 1080)',
  '2K / QHD (2560 x 1440)',
  '4K UHD (3840 x 2160)',
  'Super Retina XDR',
  'Retina Display',
  'Other'
];

const BRAND_MAP: Record<string, string[]> = {
  Phones: ['Apple', 'Samsung', 'Tecno', 'Infinix', 'Oppo', 'Redmi', 'OnePlus', 'Google Pixel', 'Other'],
  Laptops: ['Asus', 'Apple', 'HP', 'Dell', 'Microsoft', 'Lenovo', 'Alienware', 'Other'],
  Powerbanks: ['Oraimo', 'Itel', 'Anker', 'Baseus', 'Xiaomi', 'Other'],
  Audio: ['JBL', 'Sony', 'Apple', 'Bose', 'Oraimo', 'Marshall', 'Anker', 'Other'],
  Others: ['Other'],
};

const CATEGORY_FIELDS: Record<string, string[]> = {
  Phones: ['brand', 'ram', 'storage', 'condition', 'sim_type', 'os', 'screen_size', 'screen_resolution'],
  Laptops: ['brand', 'processor', 'ram', 'storage', 'finish', 'condition', 'os', 'screen_size', 'screen_resolution'],
  Powerbanks: ['brand', 'condition'],
  Screens: ['condition', 'screen_size', 'screen_resolution'],
  Audio: ['brand', 'condition'],
  Others: ['condition'],
};

export default function CreateAd() {
  const [mounted, setMounted] = useState(false);
  const [ad, setAd] = useState({ 
    type: '', title: '', description: '', price: '',
    brand: '', storage: '', ram: '', condition: '',
    processor: '', finish: '', sim_type: '', os: '', 
    screen_size: '', screen_resolution: ''
  });
  
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('create_ad_data');
    if (saved) {
      try {
        setAd(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load saved form data', e);
      }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('create_ad_data', JSON.stringify(ad));
    }
  }, [ad, mounted]);

  if (!mounted) return null;

  const handleCategoryChange = (val: string) => {
    setAd({ 
      ...ad, 
      type: val, 
      brand: '', 
      ram: '', 
      storage: '', 
      condition: '', 
      processor: '', 
      finish: '', 
      sim_type: '', 
      os: '', 
      screen_size: '', 
      screen_resolution: '' 
    });
  };

  const shouldShow = (field: string) => {
    if (!ad.type) return false;
    return CATEGORY_FIELDS[ad.type]?.includes(field);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const chosenFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...chosenFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, '');
    if (!rawValue) {
      setAd({ ...ad, price: '' });
      return;
    }
    const formattedPrice = Number(rawValue).toLocaleString('en-US');
    setAd({ ...ad, price: formattedPrice });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const imageUrls: string[] = [];

      for (const file of files) {
        const sanitizedName = file.name
          .toLowerCase()
          .replace(/[^a-z0-9.]/g, '_');
        
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}_${sanitizedName}`;
        
        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('Storage Upload Error:', uploadError);
          throw new Error(`Image Upload Failed: ${uploadError.message}. Make sure the 'images' storage bucket exists and is public.`);
        }
        
        const { data: publicUrlData } = supabase.storage
          .from('images')
          .getPublicUrl(fileName);

        if (publicUrlData?.publicUrl) {
          imageUrls.push(publicUrlData.publicUrl);
        }
      }

      const cleanData = Object.fromEntries(
        Object.entries(ad).filter(([_, v]) => v !== '' && v !== null)
      );

      const numericPrice = ad.price ? Number(ad.price.replace(/,/g, '')) : 0;

      const { error: dbError } = await supabase
        .from('ads')
        .insert([{ 
          ...cleanData, 
          price: numericPrice,
          image_url: imageUrls[0] || null, 
          images: imageUrls // Saves the full array for the multi-image gallery view
        }]);

      if (dbError) {
        console.error('Database Insert Error:', JSON.stringify(dbError, null, 2));
        throw new Error(`Database Error: ${dbError.message || JSON.stringify(dbError)}`);
      }

      localStorage.removeItem('create_ad_data');
      setAd({ 
        type: '', title: '', description: '', price: '', 
        brand: '', storage: '', ram: '', condition: '', 
        processor: '', finish: '', sim_type: '', os: '', 
        screen_size: '', screen_resolution: '' 
      });
      setFiles([]);
      alert('Ad published successfully!');
    } catch (error: any) {
      console.error('Publish error details:', error);
      alert(error.message || 'Error publishing ad. Please check your network connection and Supabase configuration.');
    } finally {
      setLoading(false);
    }
  };

  const CustomDropdown = ({ label, value, options, placeholder, onChange }: any) => (
    <div className="relative w-full">
      <label className="block text-xs font-bold text-foreground/50 uppercase tracking-widest mb-2">{label}</label>
      <button 
        type="button" 
        aria-haspopup="listbox"
        aria-expanded={openDropdown === label}
        onClick={() => setOpenDropdown(openDropdown === label ? null : label)}
        className={`w-full flex items-center justify-between p-4 bg-background border rounded-2xl transition-all duration-200 hover:border-primary/50 focus:border-primary outline-none cursor-pointer ${value ? 'border-foreground/15 shadow-sm' : 'border-foreground/20'}`}
      >
        <span className={`font-semibold text-base truncate ${!value ? 'text-foreground/40' : 'text-foreground'}`}>
          {value || placeholder}
        </span>
        <ChevronDown size={18} className={`transition-transform duration-300 text-foreground/60 ${openDropdown === label ? 'rotate-180' : ''}`} />
      </button>
      {openDropdown === label && (
        <div role="listbox" className="absolute top-full left-0 right-0 mt-2 bg-background border border-foreground/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-60 overflow-y-auto">
          {options.map((opt: string) => (
            <button 
              key={opt} 
              type="button" 
              onClick={() => { onChange(opt); setOpenDropdown(null); }} 
              className="w-full text-left px-5 py-3 hover:bg-foreground/5 transition-colors font-medium text-sm cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 pb-24">
      <div className="mb-8 border-b border-foreground/10 pb-4">
        <h1 className="text-3xl font-black tracking-tighter">Create New Ad</h1>
        <p className="text-sm text-foreground/60 mt-1">Fill out the details below to list your item for sale.</p>
      </div>
      
      <form className="space-y-8" onSubmit={handleSubmit}>
        
        {/* Category Selection */}
        <div className="bg-foreground/[0.02] p-6 rounded-3xl border border-foreground/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50">1. Select Category</h2>
          <CustomDropdown 
            label="Ad Category" 
            value={ad.type} 
            placeholder="Select category" 
            options={AD_TYPES} 
            onChange={handleCategoryChange} 
          />
        </div>

        {/* Image Upload */}
        {ad.type && (
          <div className="bg-foreground/[0.02] p-6 rounded-3xl border border-foreground/10 space-y-4 animate-in fade-in duration-500">
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50">2. Product Images</h2>
            
            <div className="border-2 border-dashed border-foreground/15 rounded-2xl p-8 text-center hover:border-primary/50 transition-colors bg-background">
              <label className="cursor-pointer flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Upload size={22} />
                </div>
                <div>
                  <span className="font-bold text-foreground block text-base">Upload Product Images</span>
                  <span className="text-xs text-foreground/50 mt-0.5 block">Select multiple pictures to build a gallery showcase</span>
                </div>
                <input 
                  type="file" 
                  accept="image/*" 
                  multiple
                  className="hidden" 
                  onChange={handleFileChange} 
                />
              </label>
            </div>

            {files.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-2">
                {files.map((file, idx) => (
                  <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-foreground/10 bg-foreground/5 group shadow-sm">
                    <img 
                      src={URL.createObjectURL(file)} 
                      alt={`Preview ${idx}`} 
                      className="w-full h-full object-cover"
                    />
                    <button 
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute top-2 right-2 bg-black/70 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors cursor-pointer"
                      aria-label="Remove image"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Basic Information */}
        <div className="bg-foreground/[0.02] p-6 rounded-3xl border border-foreground/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50">3. Basic Details</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-foreground/50 uppercase tracking-widest mb-2">Ad Title</label>
              <input 
                placeholder="e.g. iPhone 14 Pro Max 256GB" 
                value={ad.title}
                className="w-full p-4 rounded-2xl bg-background border border-foreground/15 focus:border-primary outline-none transition-all font-semibold text-base" 
                onChange={(e) => setAd({ ...ad, title: e.target.value })} 
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground/50 uppercase tracking-widest mb-2">Price (₦)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-foreground/50">₦</span>
                  <input 
                    placeholder="0" 
                    type="text" 
                    value={ad.price} 
                    className="w-full pl-9 pr-4 py-4 rounded-2xl bg-background border border-foreground/15 focus:border-primary outline-none transition-all font-bold text-lg text-primary" 
                    onChange={handlePriceChange} 
                    required 
                  />
                </div>
              </div>

              {shouldShow('condition') && (
                <CustomDropdown 
                  label="Condition" 
                  value={ad.condition} 
                  placeholder="Select condition" 
                  options={CONDITIONS} 
                  onChange={(v: string) => setAd({...ad, condition: v})} 
                />
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Specifications */}
        {(shouldShow('brand') || shouldShow('ram') || shouldShow('storage') || shouldShow('processor') || shouldShow('finish') || shouldShow('sim_type') || shouldShow('os') || shouldShow('screen_size') || shouldShow('screen_resolution')) && (
          <div className="bg-foreground/[0.02] p-6 rounded-3xl border border-foreground/10 space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50">4. Specifications</h2>
            
            <div className="space-y-4">
              {shouldShow('brand') && (
                <CustomDropdown 
                  label="Brand" 
                  value={ad.brand} 
                  placeholder="Select brand" 
                  options={BRAND_MAP[ad.type] || ['Other']} 
                  onChange={(v: string) => setAd({...ad, brand: v})} 
                />
              )}
              
              {shouldShow('processor') && (
                <div>
                  <label className="block text-xs font-bold text-foreground/50 uppercase tracking-widest mb-2">Processor</label>
                  <input 
                    placeholder="e.g. Intel i7, Apple M2" 
                    className="w-full p-4 rounded-2xl bg-background border border-foreground/15 focus:border-primary outline-none transition-all font-medium text-base" 
                    value={ad.processor}
                    onChange={(e) => setAd({...ad, processor: e.target.value})} 
                  />
                </div>
              )}

              {shouldShow('os') && (
                <CustomDropdown 
                  label="Operating System" 
                  value={ad.os} 
                  placeholder="Select operating system" 
                  options={OS_OPTIONS} 
                  onChange={(v: string) => setAd({...ad, os: v})} 
                />
              )}

              {shouldShow('sim_type') && (
                <CustomDropdown 
                  label="SIM Type" 
                  value={ad.sim_type} 
                  placeholder="Select SIM type" 
                  options={SIM_TYPE_OPTIONS} 
                  onChange={(v: string) => setAd({...ad, sim_type: v})} 
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shouldShow('screen_size') && (
                  <CustomDropdown 
                    label="Screen Size" 
                    value={ad.screen_size} 
                    placeholder="Select screen size" 
                    options={SCREEN_SIZE_OPTIONS} 
                    onChange={(v: string) => setAd({...ad, screen_size: v})} 
                  />
                )}
                {shouldShow('screen_resolution') && (
                  <CustomDropdown 
                    label="Screen Resolution" 
                    value={ad.screen_resolution} 
                    placeholder="Select screen resolution" 
                    options={SCREEN_RESOLUTION_OPTIONS} 
                    onChange={(v: string) => setAd({...ad, screen_resolution: v})} 
                  />
                )}
              </div>

              {shouldShow('finish') && (
                <CustomDropdown 
                  label="Finish / Color" 
                  value={ad.finish} 
                  placeholder="Select finish" 
                  options={FINISH_OPTIONS} 
                  onChange={(v: string) => setAd({...ad, finish: v})} 
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shouldShow('ram') && (
                  <CustomDropdown 
                    label="RAM" 
                    value={ad.ram} 
                    placeholder="Select ram" 
                    options={RAM_OPTIONS} 
                    onChange={(v: string) => setAd({...ad, ram: v})} 
                  />
                )}
                {shouldShow('storage') && (
                  <CustomDropdown 
                    label="Storage" 
                    value={ad.storage} 
                    placeholder="Select storage" 
                    options={STORAGE_OPTIONS} 
                    onChange={(v: string) => setAd({...ad, storage: v})} 
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Description Section */}
        <div className="bg-foreground/[0.02] p-6 rounded-3xl border border-foreground/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50">5. Description</h2>
          <div>
            <label className="block text-xs font-bold text-foreground/50 uppercase tracking-widest mb-2">Full Description</label>
            <textarea 
              placeholder="Provide a detailed description of the item, condition notes, accessories included, or pickup instructions..." 
              value={ad.description} 
              className="w-full p-4 rounded-2xl bg-background border border-foreground/15 focus:border-primary outline-none transition-all h-36 font-normal text-base resize-none" 
              onChange={(e) => setAd({ ...ad, description: e.target.value })} 
            />
          </div>
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-primary text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Publishing Listing...' : 'Publish Ad'}
        </button>
      </form>
    </div>
  );
}