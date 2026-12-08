import { createClient } from "@supabase/supabase-js";

export interface EventRow {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  starts_at: string;
  capacity: number;
  image_url: string | null;
}

export interface RegistrationCountRow {
  event_id: string;
  registration_count: number;
}

export interface EventWithCount extends EventRow {
  registration_count: number;
}

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);
