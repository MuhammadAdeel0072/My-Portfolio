# My-Portfolio

Single-page portfolio for Muhammad Adeel (live at adeelkhan.online), plus a `/resume` route.
Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, three.js + React Three Fiber 9 + drei 10, GSAP 3, Framer Motion 12.

## Commands

Use npm (`package-lock.json`).

- `npm run dev` (port 3000), `npm run build`, `npm run lint`
- `npx tsc --noEmit`: run this yourself. `next.config.ts` sets `ignoreBuildErrors: true`, so a passing build does not mean the types are valid.
- `npm run lint` reports two known errors in unused template files (`ui/carousel.tsx`, `hooks/use-mobile.ts`).
- The site is frontend only: no database, API routes, auth or environment variables.

## Architecture

- `src/app/page.tsx` renders `src/components/PortfolioApp.tsx` (a server component), which composes every section.
- `src/content/portfolio.ts` is the single source of truth for content. Change facts there, not in components.
- `src/app/globals.css` holds the design tokens. The design idea is "Shades": the avatar's sunglasses give the site its mark. The dark theme (default) has smoked lenses, the light theme lighter ones and a linen suit. He keeps the glasses on in both, because the portrait does not show his eyes and they must not be invented. Petrol ink and mist are the base, seafoam marks actions and active states, apricot is the second light. Type comes from one scale of utilities, set by role (`type-hero`, `type-title`, `type-sub`, `type-item`, `type-lead`); do not size headings per section. `wrap` is the shared page width. Funnel Display is for headings, Funnel Sans for text, Martian Mono only for real code and the terminal. Do not bring back the earlier circuit-board look.
- `src/components/Intro.tsx` is the loading screen. It must always open: on success, on failure and on timeout.
- `src/components/three/` is the 3D stage behind the hero, about and desk chapters. `JourneyStage.tsx` lazy-loads the model and `Scene.tsx`, and maps scroll to `journey.shot`. `avatar.ts` is the rig (IK arms, gaze, blinking, shades). `code.ts` holds real excerpts from the project repositories; do not invent code for it.
- `scripts/avatar/` makes the avatar from the portrait `public/Adeel.png`: `face.mjs` turns the photo into the skin (`face.webp`), `strands.mjs` grows hair, brows and beard (`hair.bin`, drawn by `three/hair.ts`), and `bake.mjs` sculpts the head and body to the photo's measurements and writes the uncompressed GLB. The committed `public/models/avatar.glb` is that file passed through `npx @gltf-transform/cli meshopt <in> <out> --level high`. The `avatar-*.webp` files are stills of the hero, used without WebGL.
- Hunar and FoodLink are shown through `showcases` in `portfolio.ts`. Their screens in `public/projects/` are captures of the running apps.
- `src/components/ui/` is shadcn/ui on Radix.
- The `.jsx` files in `src/components/` are unused leftovers of earlier versions. Edit the `.tsx` files. Do not delete the `.jsx` files without approval.

## Skills

| When | Skill |
|---|---|
| Choosing a visual direction, type, colour, layout | `frontend-design:frontend-design` |
| Any R3F or drei code | `pmndrs:docs` for APIs, `pmndrs:examples` for working scenes |
| GSAP code | `gsap-skills:gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-performance` (same prefix) |
| Writing or refactoring React/Next.js | `vercel-react-best-practices` |
| Accessibility and UX review of finished UI | `web-design-guidelines <files>` |

For other libraries, check current docs with Context7. For three.js core, use https://threejs.org/docs/llms.txt. Check the result in a real browser with Playwright.

Where skills disagree with this project, the project wins:

- `@gsap/react` is not installed. Use `gsap.context()` or explicit `kill()`/`revert()` in `useEffect` cleanup instead of adding it for `useGSAP`.
- GSAP skills recommend GSAP by default. Here, GSAP handles scroll-driven and timeline work, and Framer Motion handles component and UI state. Never animate the same property of one element with both.
- Use sentence case for headings and buttons, not the Title Case that `web-design-guidelines` suggests.
- Vercel rules that suggest SWR, `better-all` or `lru-cache` are not a reason to add them.

Skill files live in `.claude/`, which is gitignored. On a new clone, reinstall with:

```
claude plugin install frontend-design@claude-plugins-official
claude plugin marketplace add greensock/gsap-skills --scope project
claude plugin install gsap-skills@gsap-skills --scope project
claude plugin marketplace add pmndrs/claude-code-plugin --scope project
claude plugin install pmndrs@pmndrs --scope project
```

Then copy `skills/react-best-practices` (as `vercel-react-best-practices`) and `skills/web-design-guidelines` from github.com/vercel-labs/agent-skills into `.claude/skills/`.

## Quality bar

- **Design**: a premium, distinctive software-engineering identity. Commit to one clear idea and keep the rest quiet. No template look.
- **3D**: it must explain something about the work, not decorate. Keep the canvas lazy and client-only, with a fallback for missing WebGL, rendering paused off-screen, capped DPR, and the same information available as DOM text.
- **Motion**: animate transform and opacity. Honour `prefers-reduced-motion` in CSS, Framer (`MotionConfig`), GSAP and R3F alike; the page must be complete without motion.
- **Responsive**: check phone (375px), tablet (768px) and desktop (1440px), in both themes. No horizontal scroll, and nothing reachable by hover only.
- **Accessibility**: WCAG AA contrast, semantic HTML, full keyboard use, visible focus, working skip link.
- **Performance**: keep three.js out of the initial bundle, size images, and avoid layout shift.

## Rules

- Preserve existing sections, routes, links, SEO metadata and theme switching unless asked to change them.
- Reuse existing components and dependencies. Ask before adding a package.
- Never invent features, metrics, testimonials, roles or live links. Read the project's repository first and state its real status.
- Do not push, merge, deploy or change any remote repository without approval.

## Team projects

Hunar and FoodLink are team projects, and both repositories are read-only from here. Credit them as team work and confirm Adeel's role with the user before describing it.

- **Hunar** (https://github.com/MuhammadAdeel0072/Hunar): a pilot, "not production-ready". Check `docs/KNOWN_LIMITATIONS.md` before adding claims; `docs/FEATURES_AND_ROADMAP.md` describes a retired architecture.
- **FoodLink** (https://github.com/Iqtedar-Hassan/FoodLink---Smart-Food-Donation-Rescue-App): a university semester project.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
