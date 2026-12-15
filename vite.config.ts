/// <reference types="vitest/config" />
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig, type PluginOption, type UserConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

// The `yarn analyze` treemap with gzip sizes, written to the gitignored repo root.
async function analyzePlugin(): Promise<PluginOption> {
  const { visualizer } = await import('rollup-plugin-visualizer');
  return visualizer({
    filename: 'bundle-report.html',
    template: 'treemap',
    gzipSize: true,
    title: 'Bundle report',
    open: false,
  });
}

export default defineConfig(
  async ({ mode }): Promise<UserConfig> => ({
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      svgr({ svgrOptions: { dimensions: false } }),
      // Imported on demand so a plain build and Vitest never load the visualizer.
      mode === 'analyze' ? await analyzePlugin() : null,
    ],
    build: {
      // `.size-limit.ts` walks this manifest to find the initial chunks without naming a hash.
      manifest: true,
    },
    resolve: {
      tsconfigPaths: true,
    },
    test: {
      environment: 'jsdom',
      env: { VITE_API_BASE_URL: '' },
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['src/test/setup.ts'],
      restoreMocks: true,
      coverage: {
        provider: 'v8',
        // `include` makes Vitest count source files no test imports, so they show as 0% and not as absent.
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/mocks/**', 'src/**/*.d.ts'],
        reporter: ['text'],
      },
    },
  }),
);
