import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://dfepuvtgsqlwwcgzdvrw.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZXB1dnRnaXFsd3djZ3pkdnJ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIxMDQ5ODksImV4cCI6MjA5NzY4MDk4OX0.3y9z_UOOAdhZaVgl-9Zavaq7ZDuJcRsg2qD3visaQU4';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);