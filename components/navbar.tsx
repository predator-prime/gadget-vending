'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Heart, Menu, X, LayoutGrid, ChevronDown, Sparkles, Search, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AdProduct {
  id: string;
  title: string;
  price: number;
  type: string;
  brand?: string;
  image_url?: string;
  images?: string[];
}

const NAV_CATEGORIES = [
  { 
    name: 'Phones', 
    href: '/catalog/phones', 
    description: 'Smartphones, flagship devices & accessories' 
  },
  { 
    name: 'Laptops', 
    href: '/catalog/laptops', 
    description: 'Ultrabooks, gaming rigs & workstations' 
  },
  { 
    name: 'Powerbanks', 
    href: '/catalog/powerbanks', 
    description: 'High-capacity portable chargers & MagSafe' 
  },
  { 
    name: 'Screens', 
    href: '/catalog/screens', 
    description: '4K displays, OLED gaming & monitors' 
  },
  { 
    name: 'Audio', 
    href: '/catalog/audio', 
    description: 'Wireless earbuds, headphones & studio speakers' 
  },
  { 
    name: 'Others', 
    href: '/catalog/others', 
    description: 'Miscellaneous electronics, parts & hardware gear' 
  },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoriteCount, setFavoriteCount] = useState(0);
  
  const [searchResults, setSearchResults] = useState<AdProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef<HTMLElement>(null);

  // Sync favorites count from localStorage
  useEffect(() => {
    const updateFavoriteCount = () => {
      try {
        const savedFavs = JSON.parse(localStorage.getItem('favorites') || '[]');
        setFavoriteCount(savedFavs.length);
      } catch {
        setFavoriteCount(0);
      }
    };

    updateFavoriteCount();

    window.addEventListener('storage', updateFavoriteCount);
    window.addEventListener('favoritesUpdated', updateFavoriteCount);

    return () => {
      window.removeEventListener('storage', updateFavoriteCount);
      window.removeEventListener('favoritesUpdated', updateFavoriteCount);
    };
  }, []);

  const closeAllMenus = () => {
    setIsMobileMenuOpen(false);
    setIsCategoryOpen(false);
    setIsMobileSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalog/phones?search=${encodeURIComponent(searchQuery.trim())}`);
      closeAllMenus();
    }
  };

  // Live Supabase search effect with debounce
  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      setSearchResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data, error } = await supabase
          .from('ads')
          .select('id, title, price, type, brand, image_url, images')
          .or(`title.ilike.%${query}%,brand.ilike.%${query}%,type.ilike.%${query}%`)
          .limit(5);

        if (!error && data) {
          setSearchResults(data);
        }
      } catch (error) {
        console.error('Failed to fetch search results:', error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Safe outside click handler using pointerdown
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAllMenus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Prevent background body scrolling when mobile menu or search is open
  useEffect(() => {
    if (isMobileMenuOpen || isMobileSearchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMobileMenuOpen, isMobileSearchOpen]);

  // Dynamic search suggestions based on current query typing
  const lowerQuery = searchQuery.toLowerCase().trim();
  const dynamicSuggestions = lowerQuery
    ? ['Pro', 'Ultra', 'Max', 'Gaming', 'Wireless', 'Series', 'Display'].filter((item) =>
        item.toLowerCase().includes(lowerQuery)
      )
    : [];

  return (
    <header 
      ref={headerRef} 
      className="sticky top-0 z-50 w-full border-b border-foreground/10 bg-background/85 backdrop-blur-xl"
    >
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
        
        {/* Brand Logo */}
        <Link href="/" className="flex flex-col z-50 flex-shrink-0 leading-tight" onClick={closeAllMenus}>
          <span className="text-xl sm:text-2xl font-black tracking-tighter text-primary">FYNIE</span>
          <span className="text-[9px] sm:text-[10px] font-medium tracking-wide uppercase text-foreground/70">GADGETS & ACCESSORIES</span>
        </Link>

        {/* MIDDLE SEARCH BAR (Responsive desktop & tablet) */}
        <div className="hidden sm:flex flex-grow max-w-md mx-4 relative">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" size={16} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search gadgets, brands, or parts..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-foreground/[0.03] border border-foreground/10 text-sm focus:outline-none focus:border-primary focus:bg-background transition-all"
            />
          </form>

          {/* Desktop Live Results & Perspective Ads Dropdown */}
          {searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-background border border-foreground/10 rounded-2xl shadow-2xl p-3 z-50 max-h-96 overflow-y-auto">
              
              {/* Dynamic Query Typing Suggestions */}
              {dynamicSuggestions.length > 0 && (
                <div className="mb-3 pb-3 border-b border-foreground/10">
                  <div className="text-[10px] font-black uppercase text-foreground/40 tracking-wider mb-1.5 flex items-center gap-1">
                    <Sparkles size={12} className="text-primary" /> Suggestions for &quot;{searchQuery}&quot;
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dynamicSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setSearchQuery(`${searchQuery} ${suggestion}`)}
                        className="px-2.5 py-1 rounded-lg bg-foreground/[0.04] hover:bg-foreground/10 text-xs font-medium text-foreground transition-colors"
                      >
                        {searchQuery} <span className="text-primary font-semibold">{suggestion}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Perspective Ads & Matching Products Section */}
              <div className="text-[10px] font-black uppercase text-foreground/40 tracking-wider mb-2 flex items-center gap-1">
                <Sparkles size={12} className="text-primary" /> Perspective Ads & Results
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-6 text-foreground/50 text-xs gap-2">
                  <Loader2 size={16} className="animate-spin" /> Fetching perspective ads...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="space-y-1.5">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      href={`/catalog/${product.type}/${product.id}`}
                      onClick={closeAllMenus}
                      className="group flex items-center justify-between p-2.5 rounded-xl bg-foreground/[0.02] hover:bg-primary/5 border border-transparent hover:border-primary/20 transition-all"
                    >
                      <div className="flex items-center gap-3 truncate pr-2">
                        {product.image_url || (product.images && product.images[0]) ? (
                          <img 
                            src={product.image_url || product.images?.[0]} 
                            alt={product.title} 
                            className="w-10 h-10 object-cover rounded-lg flex-shrink-0 bg-foreground/5"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-foreground/5 flex items-center justify-center flex-shrink-0 text-foreground/40 text-xs font-bold">
                            Ad
                          </div>
                        )}
                        <div className="truncate">
                          <div className="text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate">
                            {product.title}
                          </div>
                          <div className="text-[11px] text-foreground/50 capitalize">
                            {product.brand ? `${product.brand} • ` : ''}{product.type}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs font-black text-primary flex-shrink-0">
                        ₦{Number(product.price || 0).toLocaleString()}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-foreground/50">
                  No perspective ads found for &quot;{searchQuery}&quot;
                </div>
              )}
            </div>
          )}
        </div>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden md:flex items-center gap-4 lg:gap-6 relative flex-shrink-0">
          <div>
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsCategoryOpen((prev) => !prev);
              }}
              aria-expanded={isCategoryOpen}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 select-none cursor-pointer touch-manipulation ${
                isCategoryOpen || pathname.startsWith('/catalog')
                  ? 'bg-primary text-white shadow-md shadow-primary/20' 
                  : 'bg-foreground/5 hover:bg-foreground/10 text-foreground'
              }`}
            >
              <LayoutGrid size={18} />
              <span>Categories</span>
              <ChevronDown 
                size={16} 
                className={`transition-transform duration-200 ${isCategoryOpen ? 'rotate-180' : ''}`} 
              />
            </button>
          </div>

          <Link 
            href="/favorites" 
            onClick={closeAllMenus}
            className={`relative p-2.5 rounded-xl border border-foreground/10 hover:border-foreground/20 transition-all ${
              pathname === '/favorites' ? 'bg-primary/10 text-primary border-primary/20' : 'text-foreground'
            }`}
            aria-label="View Favorite Ads"
          >
            <Heart size={20} className={favoriteCount > 0 ? 'fill-current text-red-500' : ''} />
            {favoriteCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-background">
                {favoriteCount}
              </span>
            )}
          </Link>
        </div>

        {/* MOBILE CONTROLS */}
        <div className="flex items-center gap-1 md:hidden flex-shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsMobileSearchOpen((prev) => !prev);
              setIsMobileMenuOpen(false);
            }}
            aria-label="Toggle mobile search"
            className="p-2 text-foreground focus:outline-none touch-manipulation"
          >
            <Search size={22} />
          </button>

          <Link href="/favorites" className="relative p-2 text-foreground" onClick={closeAllMenus} aria-label="View Favorite Ads">
            <Heart size={22} className={favoriteCount > 0 ? 'fill-current text-red-500' : ''} />
            {favoriteCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {favoriteCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen((prev) => !prev);
              setIsMobileSearchOpen(false);
            }}
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle mobile menu"
            className="p-2 text-foreground focus:outline-none touch-manipulation"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP FULL-SCREEN WIDTH CATEGORIES DROPDOWN                             */}
      {/* ========================================================================= */}
      <div 
        className={`absolute inset-x-0 top-full w-screen bg-background/98 backdrop-blur-2xl border-b border-foreground/10 shadow-2xl hidden md:grid transition-all duration-300 ease-in-out left-1/2 -translate-x-1/2 ${
          isCategoryOpen ? 'grid-rows-[1fr] opacity-100 py-6' : 'grid-rows-[0fr] opacity-0 py-0 border-none pointer-events-none'
        }`}
      >
        <div className="overflow-hidden w-full">
          <div className="w-full px-6 sm:px-8 lg:px-12">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-black uppercase tracking-wider text-foreground/40">
                Explore All Gadget Categories
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.name}
                  href={cat.href}
                  onClick={closeAllMenus}
                  className="group flex flex-col p-4 rounded-2xl bg-foreground/[0.02] border border-foreground/10 hover:border-primary/40 hover:bg-foreground/[0.05] transition-all duration-200"
                >
                  <span className="text-base font-bold text-foreground group-hover:text-primary transition-colors mb-1">
                    {cat.name}
                  </span>
                  <span className="text-xs text-foreground/60 leading-relaxed line-clamp-2">
                    {cat.description}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE SEARCH SLIDE-DOWN OVERLAY */}
      <div 
        className={`fixed inset-x-0 top-16 bg-background/98 backdrop-blur-2xl border-b border-foreground/10 rounded-b-3xl flex flex-col md:hidden transition-all duration-300 ease-in-out overflow-hidden ${
          isMobileSearchOpen ? 'max-h-[80vh] opacity-100 p-4 shadow-2xl' : 'max-h-0 opacity-0 p-0 border-none pointer-events-none'
        }`}
      >
        <form onSubmit={handleSearchSubmit} className="relative w-full flex-shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" size={16} />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gadgets, brands, or parts..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-foreground/[0.03] border border-foreground/10 text-sm focus:outline-none focus:border-primary"
          />
        </form>

        <div className="mt-3 overflow-y-auto flex-1">
          {searchQuery.trim() ? (
            <>
              {/* Mobile Dynamic Suggestions */}
              {dynamicSuggestions.length > 0 && (
                <div className="mb-3 pb-3 border-b border-foreground/10">
                  <div className="text-[10px] font-black uppercase text-foreground/40 tracking-wider mb-1.5 flex items-center gap-1">
                    <Sparkles size={12} className="text-primary" /> Suggestions
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dynamicSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setSearchQuery(`${searchQuery} ${suggestion}`)}
                        className="px-2.5 py-1 rounded-lg bg-foreground/[0.04] text-xs font-medium text-foreground"
                      >
                        {searchQuery} <span className="text-primary font-semibold">{suggestion}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-[10px] font-black uppercase text-foreground/40 px-1 tracking-wider mb-2 flex items-center gap-1">
                <Sparkles size={12} className="text-primary" /> Perspective Ads
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-8 text-foreground/50 text-xs gap-2">
                  <Loader2 size={16} className="animate-spin" /> Fetching perspective ads...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="space-y-1.5 pb-4">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      href={`/catalog/${product.type}/${product.id}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between p-3 rounded-xl bg-foreground/[0.02] active:bg-foreground/5 border border-foreground/5 transition-colors"
                    >
                      <div className="flex items-center gap-3 truncate pr-2">
                        {product.image_url || (product.images && product.images[0]) ? (
                          <img 
                            src={product.image_url || product.images?.[0]} 
                            alt={product.title} 
                            className="w-10 h-10 object-cover rounded-lg flex-shrink-0 bg-foreground/5"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-foreground/5 flex items-center justify-center flex-shrink-0 text-foreground/40 text-xs font-bold">
                            Ad
                          </div>
                        )}
                        <div className="truncate">
                          <span className="text-sm font-bold text-foreground truncate block">{product.title}</span>
                          <span className="text-[11px] text-foreground/50 capitalize">{product.brand ? `${product.brand} • ` : ''}{product.type}</span>
                        </div>
                      </div>
                      <span className="text-xs font-black text-primary flex-shrink-0">₦{Number(product.price || 0).toLocaleString()}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-foreground/50">
                  No perspective ads found.
                </div>
              )}
            </>
          ) : (
            <div className="text-[11px] text-foreground/50 px-1">
              Start typing to search perspective ads across categories.
            </div>
          )}
        </div>
      </div>

      {/* MOBILE HAMBURGER SLIDE-DOWN (Rounded Bottom Added) */}
      <div 
        className={`fixed inset-x-0 top-16 bg-background/98 backdrop-blur-2xl border-b border-foreground/10 rounded-b-3xl flex flex-col md:hidden overflow-y-auto transition-all duration-300 ease-in-out ${
          isMobileMenuOpen ? 'max-h-[calc(100vh-4rem)] opacity-100 p-5 pb-8 gap-4 shadow-2xl' : 'max-h-0 opacity-0 p-0 gap-0 border-none pointer-events-none'
        }`}
      >
        <div className="text-xs font-black uppercase text-foreground/40 px-1 tracking-wider">
          Browse Catalog
        </div>

        <nav className="flex flex-col gap-2">
          {NAV_CATEGORIES.map((cat) => (
            <Link 
              key={cat.name} 
              href={cat.href} 
              onClick={closeAllMenus}
              className="flex flex-col p-3.5 rounded-2xl bg-foreground/5 active:bg-foreground/15 transition-colors touch-manipulation" 
            >
              <span className="text-base font-bold text-foreground">
                {cat.name}
              </span>
              <span className="text-xs text-foreground/60 mt-0.5">
                {cat.description}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}