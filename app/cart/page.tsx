'use client';

import { useCart } from '@/context/CartContext';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart } = useCart();

  // Price is now cleanly handled as a number
  const totalPrice = cart.reduce((acc, item) => acc + (item.price || 0), 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-8">
        <ShoppingBag className="text-primary" size={24} />
        <h1 className="text-2xl font-black tracking-tighter">Your Cart</h1>
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-foreground/10 rounded-2xl bg-foreground/[0.02]">
          <ShoppingBag size={40} className="text-foreground/30 mb-4" />
          <p className="text-base font-medium mb-6 text-foreground/60">Your bag is empty.</p>
          <Link 
            href="/#featured" 
            className="bg-primary text-white px-6 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-3 border border-foreground/10 rounded-xl bg-background shadow-sm">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-foreground/5 shrink-0">
                  <Image 
                    src={item.image_url || '/placeholder.png'} 
                    alt={item.title} 
                    fill 
                    className="object-cover" 
                  />
                </div>
                <div className="flex-grow min-w-0">
                  <h3 className="font-bold text-sm mb-0.5 truncate">{item.title}</h3>
                  <p className="text-primary font-black text-lg">
                    ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-foreground/40 hover:text-red-500 rounded-lg transition-colors shrink-0"
                  aria-label="Remove item"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* Checkout Summary */}
          <div className="lg:col-span-1">
            <div className="border border-foreground/10 rounded-xl p-6 bg-foreground/[0.03] sticky top-24">
              <h2 className="text-lg font-black mb-4 tracking-tight">Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-foreground/70">
                  <span>Subtotal</span>
                  <span className="font-bold text-foreground">
                    ${totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-foreground/70">
                  <span>Shipping</span>
                  <span className="font-bold text-green-600">FREE</span>
                </div>
                <div className="h-px bg-foreground/10" />
                <div className="flex justify-between items-center pt-1">
                  <span className="font-bold">Total</span>
                  <span className="font-black text-xl tracking-tighter">
                    ${totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2">
                Checkout Now <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}