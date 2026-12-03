# App template

Runable copies this Bun and Turborepo project into each new sandbox.

The root package commands are the external contract:

- `bun run dev` starts the web app.
- `bun run dev:desktop` and `bun run dev:mobile` start platform clients.
- `bun run build` builds every package.
- `bun run start` starts or restarts the production server.
- `bun run stop` stops the production server.
- `bun run lint` and `bun run typecheck` validate the project.
- The `db:generate`, `db:migrate`, and `db:push` commands manage the database.

Deployment tools depend on these command names. Their implementations may change, but the names must remain stable.

The web package owns the API, database, and shared web interface. The mobile package is an Expo client. The desktop package is an Electron shell around the web app. Services use the fixed ports defined in `__ports.cjs`, and the web health endpoint is `/api/health`.

Secrets belong in the root `.env` file. Browser values must use the `VITE_` prefix. Commands prefixed with `internal:` are for template maintenance.

## Shortwave

A Japanese, responsive short-form video feed. `bun run dev` serves the site on the configured web port. Use a wheel, arrow keys, or a vertical swipe to change clips. The curated feed includes public Shorts played in the official YouTube iframe. The player also accepts a YouTube URL, a user-selected file, or an HTTPS URL pointing directly to a supported video. No downloader is used. Local files stay on-device, and added files or URLs last for the current tab session. Swipe the title area below a YouTube player on mobile, or use the adjacent navigation buttons.

The curated demonstration clips are cropped excerpts of Pexels videos, with source links in `packages/web/src/web/pages/shortwave-data.ts`. See https://www.pexels.com/license/ for licensing.
