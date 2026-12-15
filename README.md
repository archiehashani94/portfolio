# Archie — Portfolio

My personal portfolio site. A single-page React app with an interactive koi
pond hero (each fish is a project), an animated skills strip, project cards, and
contact links.

**Live:** https://portfolio-psi-tan-57.vercel.app/

## Stack

- **React 19** + **TypeScript**
- **Vite 8** (build/dev) with `@vitejs/plugin-react`
- **GSAP** for the koi pond animation (hand-rolled fish simulation + SVG renderer)
- **lucide-react** / **react-icons** for icons
- **oxlint** for linting
- Deployed on **Vercel**

## Develop

```bash
npm install
npm run dev        # start the dev server
npm run build      # typecheck (tsc -b) + production build to dist/
npm run preview    # preview the production build
npm run lint       # oxlint
```

## Structure

```
public/            # static assets (resume.pdf, images/, favicon)
src/
  components/
    Hero.tsx       # hero + resume button
    KoiPond.tsx    # pond: simulation loop, pointer/hover, project navigation
    koiFish.ts     # fish configs — add a project by adding a koi here
    KoiFishSvg.tsx # static SVG markup for one koi (decorative)
    koiSimulation.ts / koiRenderer.ts  # motion + per-frame drawing
    SkillsStrip.tsx
    Projects.jsx   # project cards (edit the PROJECTS array to add one)
    Contact.jsx
  styles/tokens.css  # colour + font design tokens
```

## Adding a project

1. Add an entry to `PROJECTS` in `src/components/Projects.jsx` (give it a unique
   `id`, screenshot in `public/images/`, live/GitHub URLs).
2. Optionally add a matching koi in `src/components/koiFish.ts` with
   `projectId` set to that card's `id` so a fish links to it.
