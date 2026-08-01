import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type CadenceTouch = {
  id: string;
  contact: string;
  account: string;
  title: string | null;
  email: string;
  contact_status: "active" | "bounced" | "removed";
  step_no: number;
  step_name: string;
  channel: "Email" | "LinkedIn" | "Phone";
  due_date: string;
  touch_status: "pending" | "completed" | "skipped";
  bounced_date: string | null;
  bounced_reason: string | null;
  bounced_at_step: string | null;
  completed_date: string | null;
  created_at: string;
  updated_at: string;
};
