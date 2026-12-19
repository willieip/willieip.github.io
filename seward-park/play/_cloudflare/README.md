# Publishing Seward Park Table Tennis

The game at [sewardparktabletennis.com](https://sewardparktabletennis.com/) comes from the files in `seward-park/play/` on `master`. Update `index.html` and its new assets together in one commit. Keep the old hashed assets for visitors who still have an earlier version open.

Cloudflare redirects the [old game URL](https://willieip.me/seward-park/play/) before it reaches GitHub Pages. Keep the full game in `index.html` so the new domain can serve it without a redirect loop.

## Check a release

From this directory run `node build.mjs`. It checks the hashes of the scripts and share image referenced by the game and places the current release in `dist/`. Missing or damaged files stop the build. Keep generated files out of Git.

## Cloudflare Workers Builds

| Setting | Value |
| --- | --- |
| Project | `sewardparktabletennis` |
| Production branch | `master` |
| Include paths | `seward-park/play/*` |
| Root directory | `seward-park/play/_cloudflare` |
| Build command | Leave empty. Wrangler runs the build from `wrangler.jsonc`. |
| Deploy command | `npx wrangler@4.92.0 deploy` |
| Preview builds | Off |

After a push, check the production commit and the game’s link preview. The custom domains and the redirect are managed in Cloudflare. To undo a release, revert the game commit and confirm that the resulting deployment succeeds.
