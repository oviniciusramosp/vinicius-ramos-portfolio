# Vinicius Ramos · Portfolio

Static rebuild of [viniciusramos.com](https://viniciusramos.com/) using **Astro** for reusable components, hosted on **Cloudflare Pages**.

## Stack

- **Astro 7** — static site generation, file-based routing, component islands
- **TypeScript** — typed content models (`src/data/*`)
- **CSS design tokens** — fonts, colors, radii, motion (`src/styles/tokens.css`)
- **Cloudflare Pages** — builds and publishes on every push to `main`
- **GitHub Actions** — tests and a daily check of the live site

Why Astro (vs plain HTML or SPA frameworks):

- Reusable `.astro` components without shipping a heavy client runtime
- Perfect fit for content-heavy portfolios
- First-class static output for any host
- Easy to grow with React/Vue islands later if needed

## Project structure

```
src/
  components/     # Header, Button, Tag, ProjectCard, ProjectGrid, QuoteSlider…
  data/           # site, projects, resume (single source of truth)
  layouts/        # BaseLayout
  pages/          # routes → index, resume, contact, projects/[slug]
  styles/         # tokens + global CSS
public/           # static assets
.github/workflows # tests, daily site check
```

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build    # output → dist/
npm run preview  # preview production build
```

## Hosting (Cloudflare Pages)

Project `vinicius-ramos-portfolio`, in the same Cloudflare account that holds the domain. It is connected to this
repo:

- Push to `main`: runs `npm run build` and publishes `dist/`.
- Push to another branch: publishes a preview at its own `*.vinicius-ramos-portfolio.pages.dev` address.
- Rollback: **Deployments** in the project, then **Rollback to this deployment**.

`viniciusramos.com` and `www.viniciusramos.com` are custom domains of the project. Both are proxied CNAME records to
`vinicius-ramos-portfolio.pages.dev`, and Cloudflare issues and renews their certificates.

Unknown addresses get `src/pages/404.astro`. Without it, Cloudflare Pages answers them with the home page.

## Content editing

| What | Where |
|------|--------|
| Home hero / nav / footer | `src/data/site.ts` |
| Case studies & home grid | `src/data/projects.ts` |
| Resume | `src/data/resume.ts` |

Home project sizes (`lg` | `tall` | `wide` | `sm`) drive the bento grid.

## Contact form

`/contact` posts to the same **Framer Forms** endpoint as the live site (`site.contactForm` in `src/data/site.ts`). Client-side proof-of-work runs in `src/scripts/contact-form.ts` — no Formspree key required.

## Design map (from live site)

| Token | Value |
|-------|--------|
| Background | `#000000` |
| Surface / cards | `#131219` |
| Text | `#FFFFFF` |
| Muted | `#4B485E` |
| Accent | `#008FFF` |
| Card radius | `16px` |
| Button radius | `30px` |
| Tag radius | `50px` |
| Display font | Blatant Bold / Regular |
| Body | Inter 14px / 1.7 |
| UI mono | IBM Plex Mono 12–15px |
| Nav | 64px, `backdrop-filter: blur(20px)` |

### Hover

- **Project cards:** image scales `1.02 → 1.08`, dark overlay `rgba(23,22,29,0.8)`, content stays legible
- **Nav logo:** color transition `300ms cubic-bezier(0.44,0,0.56,1)` → accent
- **Buttons:** border/background lift to white 10% fill
- **Next project:** filled black letters → white + white text-stroke

### Sliders

- **Quote slider** (case studies): horizontal drag/scroll track, duplicated quotes, L/R black fades (~105px)
- **Gallery slider** (optional per section images): horizontal scroll-snap + drag
