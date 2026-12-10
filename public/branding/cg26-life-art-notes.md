# CG26 lifestyle character

Built-in image_gen, 2026-12-10. Saved asset: cg26-life-atlas-v1.webp. Sharp used only for resize and WebP conversion with alpha preserved.

Prompt: CG26 personal character sprite atlas, exact 4-column 2-row grid. Same full-body white plush rabbit, tall pink inner ears, black aviator sunglasses, peach nose, gold star pin, teal jacket, navy shorts, cream sneakers. Polished cinematic 3D toy style, orthographic three-quarter view. Poses: idle, left walk, right walk, interacting, soccer kick, basketball throw, tennis/baseball swing, dance. No weapons, props, text, borders or ground; clean transparent silhouettes. Landscape 2:1.

Used by shared LifeCharacter component in room life, all four personal sports players and rhythm stage. Opposing sports players remain visually distinct.

## Motion v2
Built-in image_gen, 2026-12-10, reference identity from cg26-life-atlas-v1.webp. Saved cg26-life-motion-v2.webp and cg26-sports-motion-v2.webp. Each sheet is six columns by three rows.
Prompt set: same rabbit identity and outfit, full body and ears with padding, consistent foot baseline and scale, clean transparent background. Life rows: six-frame alternating walk cycle, calm reach/use/withdraw sequence, subtle rhythm weight shifts. Sports rows: six-frame soccer kick, basketball shot, racket/bat swing; each anticipates, acts, follows through and returns to ready. No props or weapons. Sharp used only to resize and encode WebP.
Runtime: time-based 30fps room travel, slower arrival near furniture, direction-aware facing, idle when stationary; sports prepare pose separate from strike and paused animations freeze.

## Animal sports opponents v1
Built-in image_gen, 2026-12-10. Asset: cg26-animal-athletes-v1.webp. Prompt: cinematic plush 3D animal athletes in exact 8 columns by 4 rows; fox in coral jersey, brown bear in yellow, gray tabby cat in purple, penguin in crimson. Columns: idle, left walk, passing, right walk, guard, wind-up, release, follow-through. Same scale and foot baseline, full-body clean transparent background. Second background-removal edit preserved all 32 figures while removing grid, white backdrop and shadows. Sampled empty-cell corner alpha 0 before conversion. Sharp only resized and encoded WebP.
Opponents use actual coordinate deltas for walk/facing; stationary players wait or guard. Pitcher animation follows windup/pitch phase and ends after release. Pausing stops all opponent actions.
