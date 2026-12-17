# Busy Beaver

Busy Beaver is an Angular web application for managing healthcare staff data. It lets users browse the nursing team, log in, and search nurses by name. It was built as a team project for module MP616 (DAW 2).

The frontend calls the Symfony API at `http://127.0.0.1:8000`; Symfony reads and writes nurse data in the shared Supabase PostgreSQL database through Doctrine. The browser does not connect to Supabase directly.

## Prerequisites

| Tool        | Version                                     |
| ----------- | ------------------------------------------- |
| Node.js     | 22.22.3+ or 24.15.0+ (tested with 24.20.0)  |
| npm         | Included with Node.js                       |
| Angular CLI | 22.2.6 (installed locally with the project) |

You don't need to install the Angular CLI globally. The commands below use `npx ng`, which runs the version installed in the project. If you have Angular CLI 22 installed globally, you can drop `npx` and run `ng` directly.

## Run locally

```bash
git clone https://github.com/israelalmore/MP616_BUSYBEAVER_ANGULAR.git
cd MP616_BUSYBEAVER_ANGULAR
npm ci
npx ng serve
```

Start the Symfony API first and ensure its database connection to Supabase is configured. The Angular app expects `GET /nurse/index` and `POST /nurse/login` at `http://127.0.0.1:8000`.

Then open <http://localhost:4200> in your browser. The page reloads automatically when you change a source file. Press `Ctrl+C` in the terminal to stop the server.

The API base URL is configured in `src/environments/environment.ts` and `src/environments/environment.development.ts`. Change `apiBaseUrl` there if Symfony runs on a different host or port. Symfony must allow CORS requests from the Angular origin.

## Build

```bash
npx ng build --base-href ./
```

The output is generated in `dist/BusyBeaverAngular/browser/`. With `--base-href ./`, asset paths are relative, so you can deploy the folder to any subdirectory of a web server.

## Frontend performance

Production build measurements from December 17, 2026:

| Metric | Before | After | Change |
| --- | ---: | ---: | ---: |
| Initial JS + CSS (raw) | 424.05 kB | 272.75 kB | -35.7% |
| Initial JS + CSS (estimated transfer) | 101.98 kB | 74.42 kB | -27.0% |

These are Angular CLI production-build measurements (`npm run build`), not Lighthouse scores or real-user Core Web Vitals. Route components are now loaded on demand, so their code is downloaded only when a route is visited.

## Tests

```bash
npx ng test --watch=false
```

This runs the unit tests with [Vitest](https://vitest.dev/). To keep the tests running while you edit, run `npx ng test` without the flag.

## Screens

| Route       | Screen      | Description                                                                         |
| ----------- | ----------- | ----------------------------------------------------------------------------------- |
| `/`         | Home        | Landing page with the main menu that links to every other screen.                   |
| `/registry` | Nurse list  | Loads registered nurses from Symfony; nurses can be marked as favorites. |
| `/login`    | Login       | Authenticates with Symfony using a username and password. |
| `/search`   | Search      | Searches the API-loaded nurses by name, username, or email (case and accent insensitive). |

Any unknown route redirects to Home. Every screen has a link back to Home.

For local development, use a test account configured in the Symfony database (the backend's sample account is `nurse1` / `n1pass`).

## Project structure

Components follow [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/): small reusable pieces are combined into bigger ones, up to full pages.

```text
src/
├── app/
│   ├── core/           Symfony API service and configuration
│   ├── atoms/          Basic UI elements: button, icon, image, input, label
│   ├── molecules/      Groups of atoms: nurse-card, search-bar
│   ├── organisms/      Complex sections: login-form, navigation-menu, nurse-list
│   ├── templates/      Shared page layout (header + content): page-layout
│   ├── pages/          One component per route: home, nurse-list, login, search
│   ├── app.routes.ts   Route definitions
│   └── app.ts          Root component (<router-outlet>)
├── index.html
├── main.ts
└── styles.css          Global styles
```

## Team

| Name               | GitHub                                               |
| ------------------ | ---------------------------------------------------- |
| Israel Alcántara   | [israelalmore](https://github.com/israelalmore)     |
| Àlex Barrera       | [alexBarrera457](https://github.com/alexBarrera457) |
| Elyas Iqbal Medina | [ElyasIT](https://github.com/ElyasIT)               |
| izaantorrico       | [izaantorrico](https://github.com/izaantorrico)     |
