import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { keepImage, readBytes } from '../lib/files';
import { localStore } from './local';
import { remoteStore } from './remote';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const store =
  url && key
    ? remoteStore(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }), readBytes)
    : localStore(AsyncStorage, keepImage);
