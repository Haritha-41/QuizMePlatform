// js/supabaseClient.js
export const SUPABASE_URL = "https://hztxngygyymfvuotomev.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh6dHhuZ3lneXltZnZ1b3RvbWV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5OTc0NTEsImV4cCI6MjA4MzU3MzQ1MX0.Ddff0wW9OiA8vsQxnwtAbNV9sOS5As2d3fD_MsCpjwo";
export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
