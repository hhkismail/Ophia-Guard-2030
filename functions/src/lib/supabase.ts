// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// TypeScript types matching our schema
export type ScamBlacklist = {
  id: string
  account_number: string
  account_name: string
  reason: string
  country_of_origin: string
  account_age_days: number
  flag_count: number
  created_at: string
}

export type Transaction = {
  id?: string
  user_id: string
  amount: number
  recipient_name: string
  recipient_account: string
  category: string
  user_note: string
  risk_score?: number
  action_taken?: string
  challenge_question?: string
  user_confirmed?: boolean | null
  created_at?: string
}