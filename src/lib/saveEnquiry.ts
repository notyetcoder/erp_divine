import { getSupabase } from "@/lib/supabase";

export type EnquiryRow = {
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
};

type Client = ReturnType<typeof getSupabase>;

const ATTEMPTS = 3;

/**
 * Saves one enquiry to Supabase, trying again if the failure looks temporary (a network error or a
 * 5xx answer from the platform, such as a brief gateway or certificate error). A 4xx answer means
 * the request itself was refused, for example by a security rule, so trying again would not help.
 * The client and the pause are parameters only so this can be tested without a real database.
 */
export async function saveEnquiry(
  row: EnquiryRow,
  getClient: () => Client = getSupabase,
  pause: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
): Promise<boolean> {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const { error, status } = await getClient().from("contact_submissions").insert(row);
      if (!error) return true;
      // Log the status and a short message, never the visitor's details.
      console.error(`Supabase insert failed (attempt ${attempt} of ${ATTEMPTS}, HTTP ${status}): ${String(error.message).slice(0, 200)}`);
      if (status >= 400 && status < 500) return false;
    } catch (err) {
      console.error(`Supabase insert threw (attempt ${attempt} of ${ATTEMPTS}):`, err instanceof Error ? err.message : err);
    }
    if (attempt < ATTEMPTS) await pause(600 * attempt);
  }
  return false;
}
