import { createClient } from '@supabase/supabase-js';

// Access Supabase environment variables from Vite configuration injection standard
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || (import.meta as any).env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || (import.meta as any).env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

/**
 * Supabase Client instantiation.
 * For production corporate deployments:
 * 1. Define variables in .env inside the workspace.
 * 2. Feed security credentials over TLS.
 */
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null as any;

/**
 * Example function showing standard PostgreSQL query operations.
 * Replace with your direct model logic.
 */
export async function getEmployeesFromSupabase() {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Supabase query error:', error.message);
    throw error;
  }
  return data;
}

/**
 * Example function showing standard INSERT operations for new rows.
 */
export async function insertEmployeeToSupabase(payload: any) {
  const { data, error } = await supabase
    .from('employees')
    .insert([payload])
    .select();

  if (error) {
    console.error('Supabase commit error:', error.message);
    throw error;
  }
  return data[0];
}
