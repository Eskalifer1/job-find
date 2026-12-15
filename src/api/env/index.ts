import { z } from 'zod';

// Zod probes `eval` to compile schemas, which the CSP in `vercel.json` blocks and reports. Off
// here because `main.tsx` imports this module first, before any schema exists.
z.config({ jitless: true });

const envSchema = z.object({
  VITE_API_BASE_URL: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).optional(),
});

interface DemoEnv {
  isDemoMode: true;
  apiBaseUrl: null;
}

interface ApiEnv {
  isDemoMode: false;
  /** Never log it: it carries a personal token. */
  apiBaseUrl: string;
}

type Env = DemoEnv | ApiEnv;

/** The error message never contains the value, because the real URL carries a personal token. */
function parseEnv(raw: { VITE_API_BASE_URL?: string | undefined }): Env {
  const parsed = envSchema.safeParse({ VITE_API_BASE_URL: raw.VITE_API_BASE_URL?.trim() });

  if (!parsed.success) {
    throw new Error(
      'VITE_API_BASE_URL must be empty (demo mode) or an http(s) URL. The value is not printed.',
    );
  }

  const apiBaseUrl = parsed.data.VITE_API_BASE_URL;

  if (!apiBaseUrl) {
    return { isDemoMode: true, apiBaseUrl: null };
  }

  return { isDemoMode: false, apiBaseUrl };
}

// A token in a client-side `VITE_` variable is acceptable here: the task issues a personal sandbox
// URL the deployed build must call directly. A production API would sit behind a server proxy.
const ENV: Env = parseEnv(import.meta.env);

export { ENV, parseEnv };
