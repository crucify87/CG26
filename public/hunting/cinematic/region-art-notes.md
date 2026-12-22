# Region art v1

Generated with the built-in image_gen tool on 2026-12-10. Alpha preserved; Sharp used only for WebP conversion, resize and equal panel extraction.

## Monster prompt
Transparent cinematic 3D toy-like creature atlas, 4 columns by 8 rows. Rows: ice yeti, frost wisp, cyber knight, sentinel robot, neon spider, obsidian lava knight, golden dragon, red imp. Columns: walk contact, opposite walk passing, attack anticipation, striking lunge. Full bodies facing left, consistent orthographic three-quarter camera, equal square cells, padding, no text or borders.

## Environment prompt
Three equal horizontal panels stacked vertically: snowy mountain ice sanctuary; teal and violet cyber neon ruins; obsidian volcanic abyss surrounded by lava. Cinematic stylized 3D, slightly elevated camera, broad clear walkable center, props at edges, no characters, labels or UI.

## Saved assets
- region-monsters-v1.webp
- frost-sanctuary-v1.webp
- neon-sanctuary-v1.webp
- ember-sanctuary-v1.webp

## Region monsters v2: transparent cutout correction
Built-in image_gen edit of region-monsters-v1.webp. Prompt: Background removal only; preserve all 32 poses and exact 4 by 8 grid. Remove gray/white cloudy backdrop, pale haze and rectangular patches; outside silhouettes alpha 0, preserve fur and flame edges. No rearrangement, ground or new objects. Saved as region-monsters-v2.webp.
Validated every cell corner: original alpha up to 68/255; corrected alpha at most 1/255 before conversion. Existing v1 retained as source; runtime references v2 to refresh cached images.

## Nine-region arena refresh
Built-in image_gen. Background prompts: elevated cinematic 3D arena camera with open walkable center and scenery at edges. The six-panel sheet depicts desert tomb, pearl palace, sky garden, fungal cave, eclipse citadel and emerald forest. The four-panel sheet supplied updated frost temple, neon ruins and volcanic colosseum backgrounds.
Enemy prompts: separate 4×4 transparent sheets for sand, deep sea, sky, fungi and eclipse. One species per row, with idle/contact, movement, wind-up and strike across the columns. Region cast and pose order are documented in src/data/huntExpansion.ts. PNG cutouts were resized and encoded as sand/deep/sky/fungal/eclipse-monsters-v1.webp.
Loot prompt: a transparent 3×5 sheet of region-specific RPG equipment, two regular drops and one legendary per row. Individual icons are stored in public/hunting/loot/ and named by the equipment ID. Sharp handled deterministic cropping and WebP encoding.
