// src/app/page.tsx
import { redirect } from 'next/navigation';

export default function RootPage() {
  // Automatically redirects users to the home tab
  redirect('/home');
}