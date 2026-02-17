// js/supabaseClient.example.js
// 1) Create a Supabase project
// 2) Copy your Project URL + anon public key
// 3) Paste them below, then rename this file to supabaseClient.js (or replace the values in supabaseClient.js)

export const SUPABASE_URL = "https://YOUR_PROJECT_REF.supabase.co";
export const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_PUBLIC_KEY";
export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
