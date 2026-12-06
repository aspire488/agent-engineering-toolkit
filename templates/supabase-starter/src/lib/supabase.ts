import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const configured = Boolean(url && key);
// Placeholder values keep createClient from throwing; main.ts shows a setup message when not configured.
export const supabase = createClient(url || "http://localhost", key || "missing");
