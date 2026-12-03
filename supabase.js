const SUPABASE_URL = "https://pczzibsxkmocqqsztktc.supabase.co";

const SUPABASE_PUBLIC_KEY = "sb_publishable_YmZS6IcyT-JwpfDz3MuHfg_glYk-020";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLIC_KEY
);

console.log("Supabase conectado!");