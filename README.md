# Portfolio

Next.js, TypeScript, Tailwind CSS and Motion.

## Run it on your computer

1. Install [Node.js LTS](https://nodejs.org).
2. Open this folder in VS Code, then open its terminal.
3. Run `npm install` once.
4. Run `npm run dev` and open http://localhost:3000. Edits show up as you save.

Before you publish, run `npm run build`. It catches mistakes the preview can miss.

## Put it online

Import this repository at [vercel.com/new](https://vercel.com/new) and press Deploy. The default settings work.
After that, every push to `main` updates the live site, and every other branch gets its own preview link.

## The 3D drive (this is what Vercel puts online)

The `drive/` folder is a separate version of the portfolio: an interactive 3D hard drive in plain HTML, CSS and
JavaScript, with its own [README](drive/README.md). `vercel.json` tells Vercel to serve that folder.
To put the Next.js site online instead, delete `vercel.json`.

## Where to change things

| To change | Open |
| --- | --- |
| Case studies, project order, folder colors | `src/content/projects.ts` |
| Your LinkedIn, email and site description | `src/content/site.ts` |
| Fonts, colors, spacing | `src/app/globals.css` |
| The folder and how it moves | `src/components/Folder.tsx` |
| The project drawings | `src/components/ProjectArt.tsx` |
| Home, about, contact pages | `src/app/page.tsx`, `src/app/about/page.tsx`, `src/app/contact/page.tsx` |

## Good first edits

1. In `Folder.tsx`, change `y: -36` to `y: -60` and hover a folder. Then try `stiffness: 120`.
2. In `projects.ts`, move a project up or down and watch the drawer reorder.
3. In `site.ts`, add your email and check the contact page.

## Adding 3D later

Install `three @react-three/fiber @react-three/drei`, build the scene as its own component, and load it with
`next/dynamic` so the rest of the site stays fast. Keep the current drawing as the fallback.
