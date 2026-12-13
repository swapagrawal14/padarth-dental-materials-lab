# Credits

Every file under `media/` that did not come from this repository's own code is listed here. All third-party assets are CC0 (public domain). No attribution is required, it is given as a courtesy.

## Environment map (HDRI)

| File | Source | Author | Licence |
| --- | --- | --- | --- |
| `media/env/studio_512.hdr` | [Studio Small 09](https://polyhaven.com/a/studio_small_09) (1k HDR) from Poly Haven | Poly Haven (see the asset page for the individual author) | CC0 |

The original 1024x512 file was reduced to 512x256 with `scripts/shrink-hdr.mjs` (2x box filter in linear light) to keep the lab download small (0.5 MB).

## Textures

Downloaded as 1K JPG from [ambientCG](https://ambientcg.com) and re-encoded to 512x512 WebP (quality 0.82 to 0.85) with a headless browser canvas. Only the maps listed here were kept.

| File | Source asset | Author | Licence |
| --- | --- | --- | --- |
| `media/textures/bench_color.webp`, `bench_normal.webp` | [Plastic010](https://ambientcg.com/a/Plastic010) (colour, normal GL) | ambientCG | CC0 |
| `media/textures/towel_color.webp`, `towel_normal.webp` | [Fabric061](https://ambientcg.com/a/Fabric061) (colour, normal GL) | ambientCG | CC0 |
| `media/textures/wood_color.webp` | [Wood049](https://ambientcg.com/a/Wood049) (colour) | ambientCG | CC0 |
| `media/textures/rubber_normal.webp` | [Rubber004](https://ambientcg.com/a/Rubber004) (normal GL) | ambientCG | CC0 |
| `media/textures/plaster_normal.webp` | [Plaster007](https://ambientcg.com/a/Plaster007) (normal GL) | ambientCG | CC0 |

## 3D models

No downloaded models are used. Poly Haven and ambientCG have no suitable CC0 dental lab models, and Kenney.nl could not be reached from the build environment. Every prop (rubber bowl, spatula, measuring cylinder, powder tubs and scoop, vibrator, impression tray, arch with 14 teeth, towel) is modelled in code with Three.js geometry (LatheGeometry, ExtrudeGeometry with bevels, TubeGeometry) in `src/labs/gypsum/props/`. Brand names on the tub labels ("Kalpa Dental") are fictional.

## Sounds

`media/sounds/*.wav` (pour, scrape, hum, chime, buzz) are synthesized from noise and sine waves by `scripts/make-sounds.mjs`. No recordings or samples are used. Released under CC0 by the author of this repository (Dr. Swapnil Agrawal). Freesound was not used because downloads there need a login.

## Illustrations, icons and media

The ten Set icons (`media/icons/`) and the hero illustration are drawn by code in this repository (`scripts/make-icons.mjs`). The demo GIF `docs/media/lab-demo.gif` is built from frames captured from the app itself by `scripts/make-gif.mjs`. Fonts (`fonts/inter.woff2`, `fonts/mono.woff2`) were already in the repository before this change; their licence files are not stored here and should be confirmed by the maintainer.

## What is not CC0

Nothing third-party outside the lists above is bundled. Poly Haven and ambientCG publish their assets as CC0, so no per-asset author is named here for Poly Haven (the asset page lists the individual contributor). Code is under the repository licence.

## Cover and topic art (2026-12-13)
`media/covers/*` (hero, 10 Set covers, lab covers) and `media/topics/*` (27 Atlas topic images) are AI-generated stills made for Padarth by Hark at Dr. Swapnil Agrawal's request, in a glossy 3D-CGI studio style. Illustrative only; not clinical photographs. Free to use within this project.

## Logo and display font (2026-12-14)

- The logo and app icons in `media/brand/` (tooth and flask) are AI-generated for Padarth, like the cover art above.
- `fonts/jakarta.woff2` is Plus Jakarta Sans (Tokotype), SIL Open Font License 1.1, from Fontsource.
