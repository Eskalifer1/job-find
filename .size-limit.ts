import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { SizeLimitConfig } from 'size-limit';
import type { Manifest } from 'vite';

const DIST = 'dist';
const ENTRY_KEY = 'index.html';
const DETAILS_KEY = 'src/pages/VacancyDetailsPage/index.tsx';

// Throwing at config load stops `size-limit` with the message, so nothing passes silently.
// `rebuild` adds the advice only where `dist/` is missing or stale.
function fail(message: string, rebuild = false): never {
  throw new Error(`size: ${message}.${rebuild ? ' Run `yarn build` first.' : ''}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isManifest(value: unknown): value is Manifest {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (chunk) =>
        isRecord(chunk) &&
        typeof chunk.file === 'string' &&
        (chunk.imports === undefined || isStringArray(chunk.imports)) &&
        (chunk.css === undefined || isStringArray(chunk.css)),
    )
  );
}

function readManifest(): Manifest {
  const path = join(DIST, '.vite', 'manifest.json');
  if (!existsSync(path)) fail(`${path} is missing`, true);
  const manifest: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isManifest(manifest)) fail(`${path} is not a Vite manifest`);
  return manifest;
}

// The chunk for `key` plus every chunk it imports statically, transitively. Dynamic imports stay out.
function staticClosure(manifest: Manifest, key: string): Set<string> {
  const seen = new Set<string>();
  const visit = (current: string, importer: string): void => {
    if (seen.has(current)) return;
    const chunk = manifest[current];
    if (!chunk) fail(`manifest has no "${current}", imported by "${importer}"`);
    seen.add(current);
    for (const next of chunk.imports ?? []) visit(next, current);
  };
  visit(key, '(root)');
  return seen;
}

// Manifest keys to the emitted files, each of which must exist in `dist/`.
function filesOf(manifest: Manifest, keys: Iterable<string>): string[] {
  return [...keys].map((key) => {
    const file = manifest[key]?.file;
    if (!file) fail(`manifest entry "${key}" has no file`);
    const path = join(DIST, file);
    if (!existsSync(path))
      fail(`${path} is listed by the manifest for "${key}" but is missing`, true);
    return path;
  });
}

function cssFiles(): string[] {
  if (!existsSync(DIST)) fail(`${DIST}/ is missing`, true);
  const files = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.css'))
    .map((file) => join(DIST, file));
  if (files.length === 0) fail(`${DIST}/ holds no CSS file`, true);
  return files;
}

const manifest = readManifest();

const entry = manifest[ENTRY_KEY];
if (!entry?.isEntry) fail(`manifest has no entry "${ENTRY_KEY}"`);
if (!manifest[DETAILS_KEY])
  fail(
    `manifest has no "${DETAILS_KEY}": the details page moved or is no longer lazy. Check DETAILS_KEY`,
  );

const firstLoad = staticClosure(manifest, ENTRY_KEY);
const details = [...staticClosure(manifest, DETAILS_KEY)].filter((key) => !firstLoad.has(key));
if (details.length === 0) fail('the details page is in the first load, so it is no longer lazy');

// The mock worker chunk is a dynamic import, so it is in no budget: only demo mode loads it.
const config: SizeLimitConfig = [
  { name: 'First-load JS', path: filesOf(manifest, firstLoad), limit: '190 kB', gzip: true },
  { name: 'Details page chunk', path: filesOf(manifest, details), limit: '6 kB', gzip: true },
  { name: 'CSS', path: cssFiles(), limit: '8 kB', gzip: true },
];

export default config;
