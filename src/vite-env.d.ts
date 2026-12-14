/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

/** The `VITE_*` variables the app reads; `src/api/env` parses them. */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
}

/** `import.meta`, typed with the env above. */
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
