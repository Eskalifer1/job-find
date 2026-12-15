import { z } from 'zod';

// Zod probes `eval` to compile schemas, which the CSP in `vercel.json` blocks and reports. It is off
// here because `main.tsx` imports this module first, before any schema exists.
z.config({ jitless: true });

const envSchema = z.object({
  VITE_API_BASE_URL: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).optional(),
});

/** The env when no API URL is set. */
interface DemoEnv {
  /** `true`: no API URL is set, so MSW serves the app and a banner says the data is a demo. */
  isDemoMode: true;
  /** `null` in demo mode, because requests go to `/api` on the current origin instead. */
  apiBaseUrl: null;
}

/** The env when a real API URL is set. */
interface ApiEnv {
  /** `false`: a real API URL is set, so MSW never starts and no banner renders. */
  isDemoMode: false;
  /** The http(s) URL as written, possibly with a path or a query; never log it, it carries a token. */
  apiBaseUrl: string;
}

/** The app's parsed env: demo mode with no API URL, or a real API URL. */
type Env = DemoEnv | ApiEnv;

/**
 * Parses the raw Vite env. A missing, empty or whitespace-only `VITE_API_BASE_URL` is demo mode;
 * any other value is trimmed and must be an http(s) URL, or this throws. The message never
 * contains the value, because the real URL carries a personal token.
 * @returns the parsed env; `apiBaseUrl` is the trimmed URL, without a trailing-slash rewrite.
 */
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
// URL the deployed build must call directly, and it only scopes this candidate's saved favorites.
// A production API would sit behind a server proxy holding its own credentials.
/** The env, parsed once when the module first loads. */
const ENV: Env = parseEnv(import.meta.env);

export { ENV, parseEnv };
