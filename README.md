# MFC Brand Guidelines

Brand guideline site for Modern Freight Company (MFC), built with React, Vite and Tailwind CSS.
Covers logo, colour, typography, text styles, text and logo animation, motion principles, transitions and visual elements.

## Run it

    npm install
    npm run dev            # local dev server
    npm run build          # production build in dist/
    npm run build:single   # one self-contained HTML file in dist-single/ (works offline)

## Deploy

Vercel detects Vite automatically: import the repo and deploy. No settings needed (build command `npm run build`, output `dist`).

## Structure

- `src/App.jsx` all sections of the guide
- `src/index.css` Tailwind, Poppins font faces and animation keyframes
- `src/fonts/` Poppins (embedded)
- `src/*.svg` MFC logo files
