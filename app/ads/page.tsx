import { supabase } from '@/lib/supabase';
import Link from 'next/link';

// This is a Server Component, so you can fetch data directly
export default async function AdsPage() {
  const { data: ads, error } = await supabase
    .from('ads')
    .select('*')
    .eq('placement', 'homepage_banner')
    .order('created_at', { ascending: false });

  if (error) return <div>Error loading ads: {error.message}</div>;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-black mb-8">Available Ads</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {ads?.map((ad) => (
          <Link 
            key={ad.id} 
            href={`/catalog/${encodeURIComponent(ad.type || 'all')}/${ad.id}`}
            className="border border-foreground/10 rounded-2xl p-4 hover:shadow-lg transition-shadow block bg-background group"
          >
            {ad.image_url && (
              <img src={ad.image_url} alt={ad.title} className="w-full h-48 object-cover rounded-xl mb-4 group-hover:scale-[1.02] transition-transform duration-300" />
            )}
            <h2 className="text-xl font-bold">{ad.title}</h2>
            <p className="text-primary font-bold text-lg">₦{Number(ad.price || 0).toLocaleString()}</p>
            <p className="text-foreground/60 text-sm mt-2 line-clamp-2">{ad.description}</p>
            <div className="mt-4 flex gap-2">
              <span className="bg-foreground/5 px-2 py-1 rounded-md text-xs">{ad.type}</span>
              <span className="bg-foreground/5 px-2 py-1 rounded-md text-xs">{ad.condition}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}