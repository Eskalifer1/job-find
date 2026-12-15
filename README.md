# Vacancies

A vacancy-search app: a list with search, filters and pagination, a details page, and favorites
saved through the API. React 19 + TypeScript.

**Live: https://job-find-rosy.vercel.app**

## How to run

You need Node 26 (`.nvmrc`) and Yarn. Node no longer ships Corepack, so on a fresh install run
`npm i -g yarn` first; it hands over to the Yarn 4 release in `.yarn/releases`.

```sh
yarn install
cp .env.example .env    # put your personal API URL in VITE_API_BASE_URL
yarn dev                # http://localhost:5173
```

**Without an API URL the app runs in demo mode** on mocked data, with a banner saying so, so it can
be reviewed without a token.

| Command | What it does |
| --- | --- |
| `yarn dev:demo` | Dev server in demo mode, whatever `.env` holds |
| `yarn build` / `yarn preview` | Production build / a local preview of it |
| `yarn test` | Unit and integration tests (Vitest) |
| `yarn test:e2e` | End-to-end and accessibility tests (Playwright, axe); first run `yarn playwright install chromium` |
| `scripts/gate.sh e2e` | Every check at once, as CI runs them |

## What I deliberately did not do, and why

### Libraries and architecture

- **A state manager (Redux, Zustand).** There is no global client state to keep in one. Vacancies
  and cities are server data, cached by TanStack Query; filters and the page live in the URL; the
  rest is local to a component.
- **A form library (React Hook Form, Formik).** The only form is four filters with no validation
  messages, and the URL already holds their values. For a form with many fields, errors or steps I
  would take React Hook Form with Zod.
- **Next.js and SSR.** Work.ua's vacancy lists Vite and no Next.js, so a Vite app is closer to the
  code this would join. The site is also `noindex`, so there is nothing to rank. The cost: a shared
  vacancy link previews with the app's general title, and an unknown vacancy answers 200, not 404.
  A public job site needs its vacancy pages rendered on the server.
- **A custom select.** The city filter is a styled native `<select>`: accessible and free. A long
  city list would need a searchable one (React Aria or Radix).

### Features

- **Optimistic favorites.** The heart changes after the server confirms, so it never shows a state
  that was not saved. The cost is a short wait on each click. The next step would be to change it
  at once and roll back on an error.
- **A "my favorites" page.** The API has no endpoint that lists favorites.
- **i18n.** The UI is Ukrainian only. All copy sits in `src/shared/copy/`, so a second language has
  one place to start from.
- **Dark mode.** The mock has one light theme. Colors are already tokens.
- **PWA and offline.** A vacancy list is only useful fresh, and saving needs the network.

### Production concerns

- **Hiding the API token.** It is part of the personal URL and ends up in the client bundle, because
  the API is meant to be called from the browser. A production app would proxy it through its own
  backend.
- **Error tracking (Sentry).** It needs an account and a key. Render errors show a fallback page but
  are not reported anywhere.
- **SEO and files for AI agents (`llms.txt`).** This is a test task on sandbox data, so it is closed
  to search engines on purpose. Lighthouse lowers its SEO score for that.
