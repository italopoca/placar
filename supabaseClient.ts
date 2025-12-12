import { createClient } from '@supabase/supabase-js';

// Credenciais fornecidas pelo usuário
const SUPABASE_URL = 'https://xosmemozepyodmpwjats.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_uEKzbGyzjIBDuMiy3Q4MGg_1cb_Kavv';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);