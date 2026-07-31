import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.toLowerCase() || '';

  if (!query) {
    return NextResponse.json({ products: [] });
  }

  // TODO: Replace this with your actual database query (e.g., Prisma, Supabase, MongoDB)
  const mockDatabaseProducts = [
    { id: '1', name: 'iPhone 14 Pro Max', price: 950, slug: 'iphone-14-pro-max', category: 'phones' },
    { id: '2', name: 'MacBook Pro M2', price: 1200, slug: 'macbook-pro-m2', category: 'laptops' },
    { id: '3', name: 'Anker 24,000mAh Powerbank', price: 85, slug: 'anker-powerbank', category: 'powerbanks' },
    { id: '4', name: 'Dell UltraSharp 4K Monitor', price: 450, slug: 'dell-ultrasharp-4k', category: 'screens' },
  ];

  const filtered = mockDatabaseProducts.filter(p => 
    p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
  );

  return NextResponse.json({ products: filtered });
}