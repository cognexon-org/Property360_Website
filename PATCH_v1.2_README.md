# PropertyTour360 Website v1.2 Visual + Cognexon Content Patch

This archive contains only files changed or added after the v1.1 changed-files patch.

## Apply the patch

1. Extract this ZIP.
2. Copy the included `PropertyTour360_Website` folder over the existing website folder.
3. Allow replacement of matching files.
4. Start the demo with `start-demo.sh` or `start-demo.bat` from the existing project.

The existing start scripts and all unchanged Studio, trial, project and Mode A files remain in your current project and are intentionally not duplicated here.

## Main improvements

- Replaced the pale hero model with a furnished, opaque architectural dollhouse containing living, kitchen, dining, bedroom and corridor areas.
- Added stronger physical materials, lighting, reflections, scan volume, edit axes and an animated Mode A route.
- Replaced both abstract Mode A/Mode B card graphics with live Three.js mini-worlds.
- Replaced the landing Studio CSS illustration with a live Three.js design-model preview.
- Upgraded Studio rendering with rounded furniture, fabric/wood finishes, window skyline, curtains, trims, wall slats, rug texture, improved shadows and environment lighting.
- Rebuilt the About page using the supplied Cognexon company statement, 2026/5+/3/infinity statistics, mission, vision, story, five service domains, four operating principles and three founders.
- Rebuilt the Contact page with Cognexon's real email, phone, registered office and current project-availability status.
- Added `mailto:` and `tel:` actions while preserving the no-backend requirement.
- Updated the footer with Cognexon contact details.

## Static build support

The ready-to-serve `dist` replacements are included. The source build script now maps Three.js `RoundedBoxGeometry` and `RoomEnvironment` for the CDN-based static build.

## Validation performed

- Static browser modules regenerated successfully.
- JavaScript syntax checked for every emitted module.
- All emitted local import paths verified.
- No backend/API integration added.
