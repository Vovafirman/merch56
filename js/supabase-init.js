// Supabase client init (robust)
// IMPORTANT: pure JS (no <script> tags)
const SUPABASE_URL = "https://eomznhuianjpodnqgrbc.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvbXpuaHVpYW5qcG9kbnFncmJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1ODU1MTMsImV4cCI6MjA3MTE2MTUxM30.b8f55U4vPchQLHHnl_fejKnFHobtR1Dr9JEcyXuCUxw";

(function initSupabaseClient(){
  try {
    const lib = (typeof window !== 'undefined') ? window.supabase : undefined; // CDN lib object
    // If CDN lib present and no client yet, create client and override global
    if (lib && typeof lib.createClient === 'function' && (!window.supabase || !window.supabase.auth)) {
      const client = lib.createClient(SUPABASE_URL, SUPABASE_ANON);
      window.supabase = client; // now window.supabase is the client with .auth
    }
  } catch (e) {
    console.warn('Supabase init failed:', e);
  }
})();


