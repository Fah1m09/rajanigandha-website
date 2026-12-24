# Rajanigandha International website

Built with **Next.js** (App Router), React, TypeScript, Tailwind CSS and SASS.
The site is exported as static HTML (`output: "export"`) and hosted on Netlify.

## Commands

| Command         | Description                                   |
| --------------- | --------------------------------------------- |
| `npm install`   | Install dependencies                          |
| `npm run dev`   | Start the dev server on http://localhost:3000 |
| `npm run build` | Build the static site into `/out`             |
| `npm run prod`  | Serve the built `/out` folder locally         |
| `npm run lint`  | Lint the source                               |

## Where things live

- `src/app/` – routes (`page.tsx` per URL) and the root layout
- `src/views/` – the page content for each route
- `src/components/` – header, footer, product cards, gallery, animations
- `src/data/catalog.ts` – reads products from `/content` at build time
- `content/` – product JSON, edited through the admin panel at `/admin`
- `netlify/functions/track.mts` – server-side analytics endpoint

## Website assistant

The chat button answers questions about tests, machines and reagents from the product catalogue.

- `netlify/functions/assistant.mts` – the endpoint (`/api/assistant`) and the assistant's instructions
- `scripts/build-assistant-catalog.mjs` – turns `/content` into the text the assistant reads (runs before dev and build)
- `content/assistant/compatibility.json` – which reagents suit which machine, edited at `/admin`. Only entries
  marked confirmed are stated as fact; for the others visitors are told to check with an engineer.
- `src/components/Assistant.tsx` – the chat panel

It stays hidden until `NEXT_PUBLIC_ASSISTANT_ENABLED=true` and `ANTHROPIC_API_KEY` are set in Netlify.
This is checked when the site builds, so redeploy after adding or removing the key, and make sure the key is available to builds as well as functions.
`npm run dev` does not run Netlify functions; use `npx netlify dev` to try the assistant locally.

## Environment variables

See `.env.example`. Browser-side values use the `NEXT_PUBLIC_` prefix;
put local values in `.env.local`.
