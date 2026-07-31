'use client';

import { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, HardDrive, Cpu, Smartphone, Monitor } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = use(params);
  const searchParams = useSearchParams();
  const searchQueryParam = searchParams.get('search') || '';

  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchQueryParam);
  const [maxPrice, setMaxPrice] = useState(5000000);

  // Sync state if URL search query changes from Navbar
  useEffect(() => {
    setSearch(searchQueryParam);
  }, [searchQueryParam]);

  useEffect(() => {
    async function fetchCategoryAds() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('ads')
          .select('*')
          .ilike('type', category);

        if (error) throw error;
        setAds(data || []);
      } catch (err) {
        console.error('Error fetching category ads:', err);
      } finally {
        setLoading(false);
      }
    }

    if (category) {
      fetchCategoryAds();
    }
  }, [category]);

  const filteredAds = ads.filter(ad => {
    const query = search.toLowerCase();
    const matchesSearch = 
      ad.title?.toLowerCase().includes(query) || 
      ad.brand?.toLowerCase().includes(query) ||
      ad.type?.toLowerCase().includes(query) ||
      (query && ad.title?.toLowerCase().includes(query));

    const matchesPrice = Number(ad.price || 0) <= maxPrice;
    return matchesSearch && matchesPrice;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-black tracking-tighter capitalize mb-6">
        {search ? `Search Results for "${search}"` : category}
      </h1>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-8 p-3 border border-foreground/10 rounded-2xl bg-foreground/[0.03]">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-3 text-foreground/40" size={16} />
          <input 
            type="text" 
            value={search}
            placeholder="Search ads by title or brand..." 
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-background border border-foreground/10 focus:outline-none focus:border-primary transition-colors text-sm"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 px-3 bg-background border border-foreground/10 rounded-xl">
          <SlidersHorizontal className="text-foreground/40" size={16} />
          <span className="text-xs font-bold text-foreground/60 w-32">₦0 - ₦{maxPrice.toLocaleString()}</span>
          <input 
            type="range" min="0" max="5000000" step="50000" value={maxPrice}
            className="accent-primary w-24"
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          />
        </div>
      </div>

      {/* Products/Ads Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="border border-foreground/10 rounded-2xl p-2 bg-background h-64 flex flex-col justify-between">
              <div className="aspect-square bg-foreground/10 rounded-xl mb-3" />
              <div className="h-4 bg-foreground/10 rounded w-3/4 mb-2" />
              <div className="h-4 bg-foreground/10 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredAds.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {filteredAds.map(ad => {
            const displayImage = ad.image_url || (ad.images && ad.images[0]) || 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=800&auto=format&fit=crop';
            
            return (
              <Link 
                key={ad.id} 
                href={`/catalog/${category}/${ad.id}`}
                className="group border border-foreground/10 rounded-2xl p-2.5 bg-background hover:border-primary/30 transition-all shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square overflow-hidden rounded-xl mb-3 bg-foreground/5">
                    <Image src={displayImage} alt={ad.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h3 className="font-bold text-xs mb-1 truncate">{ad.title}</h3>
                  <p className="text-primary font-black text-sm mb-3">₦{Number(ad.price || 0).toLocaleString()}</p>
                </div>

                <div className="space-y-2">
                  {/* Scrollable Specification Chips Row matching Product Details design */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none [-ms-overflow-style:none] [supports(scrollbar-width:none)]:scrollbar-width-none">
                    {ad.ram && (
                      <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                        <Cpu size={11} className="text-primary" /> {ad.ram} RAM
                      </span>
                    )}
                    {ad.storage && (
                      <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                        <HardDrive size={11} className="text-primary" /> {ad.storage}
                      </span>
                    )}
                    {ad.screen_size && (
                      <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                        <Smartphone size={11} className="text-primary" /> {ad.screen_size}
                      </span>
                    )}
                    {ad.processor && !ad.ram && (
                      <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                        <Cpu size={11} className="text-primary" /> {ad.processor}
                      </span>
                    )}
                  </div>

                  <button className="w-full bg-foreground/5 py-2 rounded-lg text-xs font-bold hover:bg-primary hover:text-white transition-all cursor-pointer">
                    View Details
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-foreground/10 rounded-2xl">
          <p className="text-sm text-foreground/60">No ads found matching your search.</p>
        </div>
      )}
    </div>
  );
}