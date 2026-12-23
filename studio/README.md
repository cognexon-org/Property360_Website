# ProgressionAi Studio

Source for the 3D studio and walkthrough. The website serves the built copy in `public/studio`,
so you only need this folder when you want to change the studio.

Rebuild after a change: `cd studio && npm install && npm run build`

- `app/plan.js`: room outlines, windows, doors, lighting-map layout
- `app/data.js`: starting furniture layout, paint and fabric colours, looks
- `app/furniture.js`: furniture models and the catalogue (names, sizes, sample prices)
- `app/bake.js`, `app/sky.js`: light solver, sun position (Bengaluru)
- `app/gfx.js`: materials, walls, city view, image processing
- `app/app.js`, `app/index.html`, `app/style.css`: studio interface
- `app/theme.css`: website colours and fonts, applied over `style.css`

The website opens `studio/index.html` for the full studio and `studio/index.html?embed=walk`
for the walkthrough on the homepage.
