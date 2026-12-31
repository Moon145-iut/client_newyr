# Happy New Year 2027: best-friend keepsake

Fill in one form (photo optional), get a short link, send it. Your friend sees the postcard, envelope and fireworks.

## Deploy on Vercel
1. `npx vercel` in this folder (create a new project).
2. In the project dashboard: Storage, create a **private** Blob store, connect it to the project.
3. `npx vercel --prod`

Without the store, links still work but carry text only, no photo.

## Notes
- Anyone with a link can see that gift. Gifts are kept until you delete them from the Blob store.
- There is no rate limit on creating gifts; add a Vercel Firewall rule before sharing widely.
- Music is generated in `script.js`.
