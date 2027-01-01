# Asset register

| Item | Origin | Use |
| --- | --- | --- |
| three.js, merge.js, Reflector.js | [Three.js r160](https://github.com/mrdoob/three.js/tree/r160), MIT, see THREE-LICENSE | Local runtime and addons with relative imports |
| Street, signs, windows, rain, fruit, interiors, road texture | city.js and game.js | Generated at runtime with Canvas and Three.js |
| People, jacket badge, cab, pistol | actors.js | Original ring meshes, hierarchical joint animation, decorative meshes |
| Rain bed, footsteps and impacts | audio.js | Web Audio synthesis |
| score.mp3 | Original 48-second instrumental made for this game with Sound | 64 kbps mono MP3 with short fades |
| street.jpg | Headless Chromium capture from the street development build | Actual game view |

## Reference board

[Mong Kok markets](https://www.theguardian.com/travel/2016/oct/31/hong-kong-shopping-guide-mong-kok-street-markets) informed the layering of hanging signs and awnings. [Night lighting study](https://www.dcfever.com/campaigns/2019/nightlights/view.php?id=232) informed the split between shop lighting and wet road reflections. No reference photos are distributed as game assets.

Higgsfield hosted the render checks and audio conversion. No purchased mesh, third-party character, or extracted game asset is included. The people use procedural joint animation without a skinned mesh. Fonts use the browser's system fallback, including Traditional Chinese support where installed.
