'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ArrowLeft, Trash2, ExternalLink, HardDrive, Cpu, Smartphone, Monitor } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function FavoritesPage() {
  const [favoriteAds, setFavoriteAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavoriteAds = async () => {
    try {
      setLoading(true);

      // 1. Get raw items from localStorage
      const rawFavs = JSON.parse(localStorage.getItem('favorites') || '[]');

      // 2. Normalize data: Extract string IDs whether stored as ["123"] or [{ id: "123" }]
      const favIds: string[] = rawFavs
        .map((item: any) => (typeof item === 'object' && item !== null ? item.id : item))
        .filter((id: any) => typeof id === 'string' && id.trim().length > 0);

      // 3. If no valid IDs exist, clear list early
      if (favIds.length === 0) {
        setFavoriteAds([]);
        setLoading(false);
        return;
      }

      // 4. Fetch matching ads from Supabase
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .in('id', favIds);

      if (error) {
        console.error('Error fetching favorite ads from Supabase:', error);
      } else {
        setFavoriteAds(data || []);
      }
    } catch (error) {
      console.error('Failed to parse favorites:', error);
      setFavoriteAds([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavoriteAds();

    // Listen for storage updates across components
    window.addEventListener('favoritesUpdated', fetchFavoriteAds);
    window.addEventListener('storage', fetchFavoriteAds);

    return () => {
      window.removeEventListener('favoritesUpdated', fetchFavoriteAds);
      window.removeEventListener('storage', fetchFavoriteAds);
    };
  }, []);

  const removeFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const rawFavs = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    // Filter out the removed ID from both string/object structures
    const updatedFavs = rawFavs.filter((item: any) => {
      const itemId = typeof item === 'object' && item !== null ? item.id : item;
      return String(itemId) !== String(id);
    });

    localStorage.setItem('favorites', JSON.stringify(updatedFavs));
    
    // Update local state and trigger global events
    setFavoriteAds((prev) => prev.filter((ad) => String(ad.id) !== String(id)));
    window.dispatchEvent(new Event('favoritesUpdated'));
    window.dispatchEvent(new Event('storage'));
  };

  const clearAllFavorites = () => {
    localStorage.removeItem('favorites');
    setFavoriteAds([]);
    window.dispatchEvent(new Event('favoritesUpdated'));
    window.dispatchEvent(new Event('storage'));
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 animate-pulse">
        <div className="h-10 bg-foreground/10 rounded-2xl w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-36 bg-foreground/10 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-24">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
        <div>
          <Link href="/" className="inline-flex items-center text-sm font-bold text-foreground/60 hover:text-primary mb-2 transition-colors">
            <ArrowLeft size={16} className="mr-2" /> Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight flex items-center gap-3">
            Favorites
            <span className="text-sm font-bold bg-primary/10 text-primary px-3 py-1 rounded-full">
              {favoriteAds.length}
            </span>
          </h1>
        </div>

        {favoriteAds.length > 0 && (
          <button
            onClick={clearAllFavorites}
            className="text-xs font-bold text-red-500 hover:text-red-600 bg-red-500/10 hover:bg-red-500/20 px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
          >
            <Trash2 size={14} /> Clear All
          </button>
        )}
      </div>

      {/* Favorites Listing */}
      {favoriteAds.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center border border-dashed border-foreground/15 rounded-3xl p-8 bg-foreground/5">
          <div className="p-4 bg-foreground/10 rounded-full mb-4">
            <Heart size={32} className="text-foreground/40" />
          </div>
          <h2 className="text-xl font-bold mb-2">No saved favorites yet</h2>
          <p className="text-foreground/60 text-sm max-w-md mb-6">
            Click the heart icon on any listing while browsing to save items you want to keep track of.
          </p>
          <Link
            href="/"
            className="bg-primary text-white font-bold px-6 py-3 rounded-2xl transition-all hover:opacity-90 shadow-lg shadow-primary/25"
          >
            Explore Listings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {favoriteAds.map((ad) => {
            const imageUrl = (ad.images && ad.images[0]) || ad.image_url || '/placeholder.png';
            
            return (
              <div
                key={ad.id}
                className="group relative bg-background border border-foreground/10 rounded-3xl overflow-hidden hover:border-primary/40 transition-all hover:shadow-lg flex items-stretch p-3 gap-4"
              >
                {/* Image Container on Left */}
                <div className="relative w-32 sm:w-36 h-auto min-h-[130px] flex-shrink-0 bg-foreground/5 rounded-2xl overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt={ad.title || 'Product Image'}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Content & Details on Right */}
                <div className="flex flex-col justify-between flex-grow min-w-0 py-0.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {ad.category || ad.type || 'Listing'}
                      </span>
                      {/* Delete / Unfavorite Button */}
                      <button
                        type="button"
                        onClick={(e) => removeFavorite(ad.id, e)}
                        aria-label="Remove from favorites"
                        className="p-1.5 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all cursor-pointer z-10"
                      >
                        <Trash2 size={14} pointerEvents="none" />
                      </button>
                    </div>

                    <h3 className="font-bold text-sm sm:text-base line-clamp-1 group-hover:text-primary transition-colors">
                      {ad.title}
                    </h3>

                    <p className="text-base sm:text-lg font-black text-primary">
                      ₦{Number(ad.price || 0).toLocaleString()}
                    </p>
                  </div>

                  {/* Scrollable Specification Chips Row */}
                  <div className="my-2">
                    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none [-ms-overflow-style:none] [supports(scrollbar-width:none)]:scrollbar-width-none">
                      {ad.ram && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-0.5 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Cpu size={11} className="text-primary" /> {ad.ram} RAM
                        </span>
                      )}
                      {ad.storage && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-0.5 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <HardDrive size={11} className="text-primary" /> {ad.storage}
                        </span>
                      )}
                      {ad.screen_size && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-0.5 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Smartphone size={11} className="text-primary" /> {ad.screen_size}
                        </span>
                      )}
                      {ad.resolution && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-0.5 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Monitor size={11} className="text-primary" /> {ad.resolution}
                        </span>
                      )}
                      {ad.processor && !ad.ram && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-0.5 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Cpu size={11} className="text-primary" /> {ad.processor}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* View Details Link */}
                  <div>
                    <Link
                      href={`/catalog/${ad.category || 'general'}/${ad.id}`}
                      className="inline-flex items-center justify-center gap-1.5 bg-foreground/5 hover:bg-primary hover:text-white font-bold px-4 py-2 rounded-xl text-xs sm:text-sm transition-all w-full sm:w-auto"
                    >
                      View Details <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}