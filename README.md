# ALVERA Interiors

Responsive React + TypeScript website for **ALVERA Interiors** (`@alverainteriordesign`), built with Vite and Tailwind CSS.

## Running Locally

```bash
npm install
npm run dev
```

## Type-Checking & Production Build

```bash
npm run lint
npm run build
npm run preview
```

## Adding Authentic Photography

The repository includes organized asset folders under `public/images/`:

- `public/images/hero/` — Primary hero interior photograph (plus optional mobile crop)
- `public/images/about/` — Studio portrait or project photograph for the About section
- `public/images/projects/` — Completed interior & furnishing project photographs
- `public/images/services/` — Supporting finish and material photography (currently includes `wallpaper-swatch-selection.jpg` extracted cleanly from ALVERA's `DESIGN` highlight)

After placing cleaned photographs into these folders, update `HERO_MEDIA`, `ABOUT_MEDIA`, and `GALLERY_ITEMS` in `src/data/content.ts`.

## Contact Form Behaviour

No server-side email backend is configured in this frontend build. Submitting the enquiry form validates all fields and opens a disclosed confirmation panel allowing visitors to confirm and send their formatted enquiry via **WhatsApp** (`+971 52 605 3459`) or their local **email client** (`Info@alverainteriors.com`).
