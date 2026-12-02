# Chioschi floreali — 1.3.8

Three original semi-realistic illustrations generated with the built-in
`image_gen` tool on 2 December 2026. They evoke the locations rather than
document their actual architecture. No source photography was used.

| Location | Original | Published WebP |
| --- | --- | --- |
| Via Chiana | [chiosco-chiana.png](chiosco-chiana.png) | `assets/chiosco-chiana-{640,960}.webp` |
| Piazza Santiago del Cile | [chiosco-santiago.png](chiosco-santiago.png) | `assets/chiosco-santiago-{640,960}.webp` |
| Viale Maresciallo Pilsudski | [chiosco-pilsudski.png](chiosco-pilsudski.png) | `assets/chiosco-pilsudski-{640,960}.webp` |

Exact final prompts: [prompts.json](prompts.json). Originals: 1536×1024.
WebPs preserve the full composition: 640×427 (88–107KB) and 960×640
(191–225KB), quality 80, without cropping.

To regenerate delivery assets, install `sharp` as a development tool and run
`node scripts/build-location-assets.mjs`. Alternatively set `SHARP_MODULE`
to an existing Sharp package directory. Sharp is only used for mechanical
resizing and encoding; the site needs no runtime image dependency.
