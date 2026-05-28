// // src/config/supabase.ts
// // Este archivo conecta nuestra app con la base de datos en Supabase

// import { createClient } from '@supabase/supabase-js';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// // ⚠️ REEMPLAZA ESTOS VALORES con los tuyos de Supabase
// const SUPABASE_URL: string = 'https://rnxzpprxpnlcgsyktami.supabase.co';
// const SUPABASE_ANON_KEY: string = 'sb_publishable_msxltMwHzRW6vxhvw3tmhQ_jscM71m1';

// // Crear el cliente de Supabase
// // AsyncStorage guarda la sesión del usuario incluso si cierra la app
// export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
//   auth: {
//     storage: AsyncStorage,
//     autoRefreshToken: true,    // Renueva el token automáticamente
//     persistSession: true,      // Mantiene la sesión guardada
//     detectSessionInUrl: false, // No necesario en apps móviles
//   },
// });

// src/config/supabase.ts
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const SUPABASE_URL: string = 'https://rnxzpprxpnlcgsyktami.supabase.co';
const SUPABASE_ANON_KEY: string = 'sb_publishable_msxltMwHzRW6vxhvw3tmhQ_jscM71m1';

// En web usamos localStorage, en móvil usamos AsyncStorage
const storage = Platform.OS === 'web'
  ? {
      getItem: async (key: string) => localStorage.getItem(key),
      setItem: async (key: string, value: string) => localStorage.setItem(key, value),
      removeItem: async (key: string) => localStorage.removeItem(key),
    }
  : AsyncStorage;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

