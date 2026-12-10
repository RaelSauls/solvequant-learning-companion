import { createClient } from '@supabase/supabase-js';

// The publishable key is designed to be public; Row Level Security protects the data.
export const supabase = createClient(
  'https://sasxmlnwpuvxvotvlfck.supabase.co',
  'sb_publishable_EWOp7mwDoFN9aJ9ULM184A_bYCCHmLT'
);
