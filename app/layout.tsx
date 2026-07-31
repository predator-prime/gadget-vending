import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/navbar';
import { CartProvider } from '@/context/CartContext'; // Importing your new provider

// Initialize the font
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-background text-foreground min-h-screen flex flex-col">
        {/* Wrap your app in the CartProvider to persist state globally */}
        <CartProvider>
          {/* Persistent Header */}
          <Navbar />
          
          {/* Main Content Area: flex-grow ensures the footer/bottom nav is pushed to the bottom */}
          <main className="flex-grow">
            {children}
          </main>
          
          {/* Bottom Nav will be added here later */}
        </CartProvider>
      </body>
    </html>
  );
}