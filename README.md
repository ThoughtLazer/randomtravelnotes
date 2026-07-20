# Random Travel Notes

The source for [randomtravelnotes.com](https://www.randomtravelnotes.com) - a clean, simple travel blog.

Built with **Next.js (App Router, static export)** and **Tailwind CSS**, deployed to **Azure Static Web Apps** via **GitHub Actions**, and served through **Azure Front Door**.

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # static export to ./out
npm run lint
```

## Writing a note

Posts are Markdown files in `src/content/posts/`. The filename (minus `.md`) is the URL slug.

```markdown
---
title: "Why Bogota is One of My Favorite Cities in the World"
date: 2017-03-01
excerpt: "One-line summary shown on cards and previews."
category: "South America"        # grouped as a "region"
location: "Bogota, Colombia"     # shown with a pin icon
tags:
  - "Colombia"
  - "Bogota"
featuredImage: "/images/bogota.jpg"   # optional; falls back to a gradient
atAGlance:                            # optional; renders a scannable box at the top
  - label: "When I went"
    value: "March 2017"
  - label: "Worth it?"
    value: "One of my favorite cities"
---

Body content in Markdown...
```

Only `title` and a valid `date` are required. Posts with a missing title or an
invalid date are skipped at build time. New posts appear automatically on the
home carousel, the `/blog` index, and the matching `/blog/{year}` archive.

## Deployment

See [`infra/README.md`](infra/README.md) for provisioning the Static Web App +
Front Door and wiring the GitHub Actions deployment token. In short: push to
`main` → GitHub Actions builds and uploads `out/` to Azure Static Web Apps →
Front Door serves it at the custom domain.
