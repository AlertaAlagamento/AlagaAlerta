import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { sessionStorage } from './mmkv';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env';

const MMKVAdapter = {
  getItem: key => Promise.resolve(sessionStorage.getString(key) ?? null),
  setItem: (key, value) => {
    sessionStorage.set(key, value);
    return Promise.resolve();
  },
  removeItem: key => {
    sessionStorage.remove(key); // use .delete(key) se MMKV v2/v3
    return Promise.resolve();
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: MMKVAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
