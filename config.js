// Mokib 313 Configuration
// =====================
// GitHub Pages + Supabase Configuration
// =====================

export const CONFIG = {
  // Supabase configuration - replace with your actual Supabase project settings
  SUPABASE_URL: 'YOUR_SUPABASE_URL',
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',

  // Arbaeen target date - 20 Safar 1449 AH
  // Format: YYYY-MM-DDTHH:MM:SS+timezone
  ARBAEEN_TARGET_DATE: '2027-07-24T18:00:00+03:00',

  // Contact information
  UPI_ID: '7417382424-2@ybl',
  WHATSAPP_INDIA: '919997738272',
  WHATSAPP_KUWAIT: '96567684580',

  // Service names (English/Urdu)
  SERVICES: [
    { id: 1, en: 'Drinking Water', ur: 'پینا پانی' },
    { id: 2, en: 'Indian Masala Tea', ur: 'Masala Chai' },
    { id: 3, en: 'Juice & Cold Refreshments', ur: 'جھ 불과 ٹھڈے روشنی' },
    { id: 4, en: 'Snacks & Light Food', ur: 'نہاری اور ہلکی کھانا' },
    { id: 5, en: 'Fresh Fruits', ur: 'Fresh Fruits' },
    { id: 6, en: 'WiFi & Mobile Charging', ur: 'WiFi & Mobile Charging' }
  ],

  // Prayer city options (corrected Arabic/Urdu)
  PRAYER_CITIES: [
    { id: 1, name: 'Najaf', ar: 'النوف', ur: 'نجف اشرف' },
    { id: 2, name: 'Karbala', ar: 'كربلاء', ur: 'کربلاء معلیہ' }
  ],

  // Default prayer method (0 = Leva Institute Qum, 1 = AlAdhan default)
  PRAYER_METHOD: 0
};