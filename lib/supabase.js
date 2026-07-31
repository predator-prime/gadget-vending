import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Debug: Check if keys are loaded
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase environment variables!");
} else {
  console.log("Supabase client initialized successfully.");
}