'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, SlidersHorizontal, HardDrive, Cpu, Smartphone, Monitor } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const TABS = ['All', 'Phones', 'Laptops', 'Powerbanks', 'Screens'];

// Helper function to shuffle an array randomly (Fisher-Yates algorithm)
function shuffleArray(array: any[]) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function HomePage() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('All');
  const [ads, setAds] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);

      // Fetch Real Hero Banners from Database
      const { data: heroData } = await supabase
        .from('hero_slides')
        .select('*')
        .eq('active', true)
        .order('created_at', { ascending: false });

      if (heroData && heroData.length > 0) {
        setHeroSlides(heroData);
      } else {
        setHeroSlides([
          { 
            id: 'default-1', 
            image_url: 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?q=80&w=2000&auto=format&fit=crop',
            title: 'Ultimate Phones & Laptops',
            subtitle: 'Discover the latest in mobile technology and high-performance computing. Engineered for speed, style, and productivity.'
          },
          { 
            id: 'default-2', 
            image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2000&auto=format&fit=crop',
            title: 'Immersive Audio & Gear',
            subtitle: 'Elevate your daily entertainment and focus with studio-grade sound and cutting-edge accessories.'
          },
          { 
            id: 'default-3', 
            // Local file for the third slide (place your image in the public folder e.g., /power-banner.jpg)
            image_url: '/fynie.jpg', 
            title: 'Next-Gen Power Solutions',
            subtitle: 'Stay charged anywhere you go with ultra-reliable power banks and fast-charging hardware.'
          }
        ]);
      }

      // Fetch Real Ads from Database and randomize them
      const { data: adData } = await supabase
        .from('ads')
        .select('*');

      if (adData) {
        const randomizedAds = shuffleArray(adData);
        setAds(randomizedAds);
        setProducts(randomizedAds);
      } else {
        const { data: productData } = await supabase
          .from('products')
          .select('*');

        if (productData) {
          setProducts(shuffleArray(productData).slice(0, 30));
        }
      }

      setLoading(false);
    }

    fetchData();
  }, []);

  // Hero slider rotation timer
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const filteredProducts = activeTab === 'All' 
    ? products 
    : products.filter(p => (p.type || p.category)?.toLowerCase() === activeTab.toLowerCase());

  const currentSlide = heroSlides[currentIdx] || heroSlides[0];

  return (
    <div className="p-4 md:p-8 space-y-16">
      
      {/* Hero Section */}
      <section className="relative w-full rounded-3xl overflow-hidden p-8 md:p-16 flex flex-col items-start justify-center text-white shadow-2xl min-h-[450px]">
        <div className="absolute inset-0 z-0">
          {heroSlides.map((slide, idx) => {
            const slideImg = slide.image_url || slide.image;
            const isLocal = slideImg?.startsWith('/');

            return (
              <div 
                key={slide.id || idx}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === currentIdx ? 'opacity-100' : 'opacity-0'}`}
              >
                {isLocal ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={slideImg} alt={slide.title || "Showcase"} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <Image src={slideImg || 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?q=80&w=2000&auto=format&fit=crop'} alt={slide.title || "Showcase"} fill className="object-cover" priority={idx === 0} sizes="100vw" />
                )}
              </div>
            );
          })}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent z-10" />
        </div>
        
        <div className="relative z-20 max-w-xl">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 leading-tight">
            {currentSlide?.title || 'Ultimate Phones & Laptops.'}
          </h1>
          
          <p className="text-base md:text-xl text-gray-200 mb-8 leading-relaxed">
            {currentSlide?.subtitle || currentSlide?.description || 'Discover the latest in mobile technology and high-performance computing. Engineered for speed, style, and productivity.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-full font-bold transition-transform shadow-xl text-center touch-manipulation cursor-pointer" 
            >
              Shop Devices
            </button>
            <Link 
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-8 py-3 rounded-full font-bold transition-all text-center border border-white/20 touch-manipulation" 
              href="/about"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* Hero Slider Dots */}
        {heroSlides.length > 1 && (
          <div className="absolute bottom-6 right-6 z-20 flex gap-2">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIdx(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${idx === currentIdx ? 'w-8 bg-primary' : 'w-2 bg-white/50'}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Database Sponsored Ads Section */}
      {ads.length > 0 && (
        <section className="w-full">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs font-black uppercase text-foreground/40 tracking-wider">
              Sponsored Ads & Listings
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ads.slice(0, 3).map((ad) => {
              // Normalize image collection into an array
              const rawImages = ad.images || ad.image_urls || [ad.image_url, ad.image, ad.img].filter(Boolean);
              const images: string[] = Array.isArray(rawImages) 
                ? rawImages.filter(Boolean) 
                : [rawImages].filter(Boolean);

              const defaultImg = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop';
              const displayImages = images.length > 0 ? images : [defaultImg];

              return (
                <Link 
                  key={ad.id} 
                  href={`/catalog/${(ad.type || ad.category)?.toLowerCase() || 'general'}/${ad.id}`}
                  className="group border border-foreground/10 rounded-3xl p-4 bg-foreground/5 shadow-md flex flex-col justify-between hover:border-primary/40 transition-all duration-300 touch-manipulation"
                >
                  <div>
                    {/* Dynamic Image Collage Container */}
                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl mb-4 bg-background/40">
                      {displayImages.length === 1 && (
                        <div className="relative w-full h-full">
                          <Image src={displayImages[0]} alt={ad.title || 'Ad'} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                        </div>
                      )}

                      {displayImages.length === 2 && (
                        <div className="grid grid-cols-2 gap-1 w-full h-full">
                          <div className="relative w-full h-full">
                            <Image src={displayImages[0]} alt={ad.title || 'Ad'} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                          <div className="relative w-full h-full">
                            <Image src={displayImages[1]} alt={ad.title || 'Ad'} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                        </div>
                      )}

                      {displayImages.length === 3 && (
                        <div className="grid grid-cols-2 gap-1 w-full h-full">
                          <div className="relative w-full h-full">
                            <Image src={displayImages[0]} alt={ad.title || 'Ad'} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                          <div className="grid grid-rows-2 gap-1 w-full h-full">
                            <div className="relative w-full h-full">
                              <Image src={displayImages[1]} alt={ad.title || 'Ad'} fill className="object-cover" />
                            </div>
                            <div className="relative w-full h-full">
                              <Image src={displayImages[2]} alt={ad.title || 'Ad'} fill className="object-cover" />
                            </div>
                          </div>
                        </div>
                      )}

                      {displayImages.length >= 4 && (
                        <div className="grid grid-cols-2 gap-1 w-full h-full">
                          <div className="grid grid-rows-2 gap-1 w-full h-full">
                            <div className="relative w-full h-full">
                              <Image src={displayImages[0]} alt={ad.title || 'Ad'} fill className="object-cover" />
                            </div>
                            <div className="relative w-full h-full">
                              <Image src={displayImages[1]} alt={ad.title || 'Ad'} fill className="object-cover" />
                            </div>
                          </div>
                          <div className="grid grid-rows-2 gap-1 w-full h-full">
                            <div className="relative w-full h-full">
                              <Image src={displayImages[2]} alt={ad.title || 'Ad'} fill className="object-cover" />
                            </div>
                            <div className="relative w-full h-full">
                              <Image src={displayImages[3]} alt={ad.title || 'Ad'} fill className="object-cover" />
                              {displayImages.length > 4 && (
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center text-white font-bold text-sm">
                                  +{displayImages.length - 4}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{ad.type || ad.category}</span>
                      <h3 className="font-bold text-base mb-1 line-clamp-1">{ad.title}</h3>
                      <p className="text-primary font-black text-lg mb-2">
                        ₦{Number(ad.price || 0).toLocaleString()}
                      </p>
                      <p className="text-foreground/60 text-xs line-clamp-2 mb-3">{ad.description}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {/* Scrollable Specification Chips Row */}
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
                      {ad.resolution && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Monitor size={11} className="text-primary" /> {ad.resolution}
                        </span>
                      )}
                      {ad.processor && !ad.ram && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Cpu size={11} className="text-primary" /> {ad.processor}
                        </span>
                      )}
                    </div>

                    <div className="w-full bg-background/50 backdrop-blur-sm border border-foreground/10 py-2 rounded-xl text-center text-xs md:text-sm font-bold group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                      View Details
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Gadgets / Real Database Products Section */}
      <section>
        <div id="featured" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8" style={{ scrollMarginTop: '100px' }}>
          <div>
            <h2 className="text-2xl font-black tracking-tighter">Featured Gadgets</h2>
            <p className="text-xs text-foreground/50 mt-1">Browse our top-tier selection of hardware</p>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex bg-foreground/5 p-1 rounded-full overflow-x-auto max-w-full scrollbar-none">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap touch-manipulation cursor-pointer ${
                  activeTab === tab ? 'bg-primary text-white shadow-lg' : 'hover:bg-foreground/10 text-foreground/70'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <div key={n} className="border border-foreground/10 rounded-3xl p-4 bg-foreground/5 animate-pulse h-72 flex flex-col justify-between">
                <div className="w-full aspect-square bg-foreground/10 rounded-2xl" />
                <div className="space-y-2 mt-4">
                  <div className="h-4 bg-foreground/10 rounded w-3/4" />
                  <div className="h-4 bg-foreground/10 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-foreground/10 rounded-3xl">
            <p className="text-foreground/50 font-bold">No products found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {filteredProducts.map((product) => {
              const productImg = product.image_url || product.image || product.img || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop';
              return (
                <Link 
                  key={product.id} 
                  href={`/catalog/${(product.type || product.category)?.toLowerCase() || 'general'}/${product.id}`}
                  className="group border border-foreground/10 rounded-3xl p-3 bg-foreground/5 hover:bg-foreground/10 hover:border-primary/30 transition-all duration-300 flex flex-col touch-manipulation justify-between"
                >
                  <div>
                    <div className="relative aspect-square overflow-hidden rounded-2xl mb-3 bg-background/40">
                      <Image 
                        src={productImg} 
                        alt={product.title || product.name || 'Product'} 
                        fill 
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                    </div>
                    
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary block mb-1">{product.type || product.category}</span>
                    <h3 className="font-bold text-sm mb-1 line-clamp-1">{product.title || product.name}</h3>
                    <p className="text-primary font-black text-base md:text-lg mb-3">
                      ₦{Number(product.price || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {/* Scrollable Specification Chips Row */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none [-ms-overflow-style:none] [supports(scrollbar-width:none)]:scrollbar-width-none">
                      {product.ram && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Cpu size={11} className="text-primary" /> {product.ram} RAM
                        </span>
                      )}
                      {product.storage && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <HardDrive size={11} className="text-primary" /> {product.storage}
                        </span>
                      )}
                      {product.screen_size && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Smartphone size={11} className="text-primary" /> {product.screen_size}
                        </span>
                      )}
                      {product.resolution && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Monitor size={11} className="text-primary" /> {product.resolution}
                        </span>
                      )}
                      {product.processor && !product.ram && (
                        <span className="inline-flex items-center gap-1 bg-foreground/5 text-foreground/70 px-2 py-1 rounded-lg text-[10px] font-bold flex-shrink-0 border border-foreground/10">
                          <Cpu size={11} className="text-primary" /> {product.processor}
                        </span>
                      )}
                    </div>

                    <div className="w-full bg-background/50 backdrop-blur-sm border border-foreground/10 py-2 rounded-xl text-center text-xs md:text-sm font-bold group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                      View Details
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}