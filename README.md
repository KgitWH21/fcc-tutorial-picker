# freeCodeCamp Tutorial Picker

Small local web app for browsing and randomly choosing freeCodeCamp-style tutorials while filtering out older or lower-value material.

## Stack

- Vite
- React
- TypeScript
- Tailwind CSS

## Features

- Starter tutorial dataset based on the provided reference component
- Filters for topic, type, duration, mood, status, and project-only mode
- Freshness controls with max-age filtering and stale-content hiding enabled by default
- Random "pick one for me" chooser based on the current filtered list
- Manual tutorial entry
- JSON import/export
- Local persistence with `localStorage`

## Local storage

This app keeps the same keys used by the reference component:

- `fcc_tutorial_picker_v1`
- `fcc_tutorial_picker_settings_v1`

## Run locally

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Optional commands

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

This project is set up to deploy with GitHub Actions.

### What is already configured

- [vite.config.ts](D:/2026/04%20-%20Apr%202026/fcc_tutorial_picker/vite.config.ts) automatically chooses the right Vite `base` path during GitHub Pages builds.
- If your repo is named `username.github.io`, it uses `/`.
- If your repo is a normal project repo like `fcc_tutorial_picker`, it uses `/<repo-name>/`.
- [.github/workflows/deploy.yml](D:/2026/04%20-%20Apr%202026/fcc_tutorial_picker/.github/workflows/deploy.yml) builds and deploys the app on pushes to `main`.

### Steps to publish

1. Create a GitHub repository and push this project to the `main` branch.
2. In GitHub, open `Settings` -> `Pages`.
3. Under `Build and deployment`, set `Source` to `GitHub Actions`.
4. Push to `main`, or run the `Deploy GitHub Pages` workflow manually from the `Actions` tab.
5. After the workflow finishes, GitHub will publish the site at:
   - `https://<username>.github.io/` for a user site repo named `<username>.github.io`
   - `https://<username>.github.io/<repo-name>/` for a normal project repo

### Notes

- The deployed app still uses browser `localStorage`, so saved tutorials stay local to each browser/device.
- JSON export/import is still the easiest backup or migration path between browsers.

## Notes

- The original canvas-style imports such as `@/components/ui/*`, `lucide-react`, and `framer-motion` were replaced with simple local Tailwind-based components and plain HTML controls so the project runs as a normal local app.
- The starter dataset text was normalized to standard ASCII punctuation where the reference file had mojibake-style dash characters.
