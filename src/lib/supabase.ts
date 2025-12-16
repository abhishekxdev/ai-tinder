import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create a client even if keys are missing to prevent app crash on load.
// Requests will fail, but the UI will render, allowing debugging.
const url = supabaseUrl || "https://placeholder.supabase.co";
const key = supabaseAnonKey || "placeholder";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase keys are missing! Check your .env file.');
}

export const supabase = createClient(url, key);
