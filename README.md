# Nuraya Longevity

A fictional bilingual medical-longevity portfolio concept created as a standalone ZS Digitals showcase. The project does not collect, store, or transmit patient information; booking and portal interactions are presentation-only demos.

## Run locally

Double-click `run-dev.cmd`, or open PowerShell in this folder and run:

```powershell
npm.cmd run dev
```

Then open `http://localhost:3000`. The root route selects Arabic or English from the saved locale and browser preferences.

## Routes

- `/en` — English, left-to-right
- `/ar` — Arabic, right-to-left

## Checks and export

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

The production export is generated in `out` and is configured for a later Netlify deployment through `netlify.toml`.

## Visual assets

The three specialist portraits and clinic interior in `public/images` are original AI-generated fictional concept assets. The Nuraya mark is a custom SVG. `public/zs-credit.svg` is the supplied ZS Digitals logo, preserved unchanged for the footer credit.
