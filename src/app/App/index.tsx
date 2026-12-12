import { COPY } from '@/shared/copy';

/** Application root. Stage 4 replaces this placeholder with the router and providers. */
function App() {
  return (
    <main className="mx-auto max-w-page px-4 py-6 md:px-10 md:py-10">
      <h1 className="font-semibold text-page-title">{COPY.app.title}</h1>
    </main>
  );
}

export { App };
