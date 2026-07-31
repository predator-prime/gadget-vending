'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-foreground/10">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold tracking-tighter text-primary">
          GADGET<span className="text-foreground">VEND</span>
        </Link>

        {/* Desktop Links (Hidden on mobile) */}
        <nav className="hidden md:flex gap-6 font-medium">
          <Link href="/catalog" className={pathname === '/catalog' ? 'text-primary' : 'hover:text-primary'}>
            Catalog
          </Link>
          <Link href="/cart" className={pathname === '/cart' ? 'text-primary' : 'hover:text-primary'}>
            Cart
          </Link>
        </nav>

        {/* CTA */}
        <Link 
          href="/catalog" 
          className="bg-primary text-white px-4 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          Explore
        </Link>
      </div>
    </header>
  );
}