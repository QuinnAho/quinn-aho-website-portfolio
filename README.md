# [Quinn Aho Portfolio Website](https://quinnaho.dev)

<img width="1903" height="981" alt="image" src="https://github.com/user-attachments/assets/c6f0379a-49bd-4708-b803-1c26b855dc78" />

<img width="1897" height="870" alt="image" src="https://github.com/user-attachments/assets/4f6651b0-1192-4bd0-ada4-f5c0684ae282" />

A sleek, interactive portfolio showcasing my (Quinn Aho’s) projects and experience.  
Built with **HTML, CSS, and JavaScript**, it features a **WebGL fluid simulation**,  
an **interactive Three.js cube**, and dynamic UI elements to create an engaging,  
modern presentation of work and skills.

## Editing the site

All the text lives in **`content.js`**. The menu, cube, pages and sheets build themselves from it.

- **Add a project, job or skill group:** copy a card in `content.js` and change it. Every field but `title` is optional.
- **Give a card a picture or clip:** `media: { src, alt }`, plus a `poster` for a clip. 4:3 fits the frame.
- **Give a card a logo:** `logo: 'media/logos/x.svg'`. It is drawn small and white, whatever its own colours.
- **Remove one:** delete its card.
- **Add, remove or reorder a section:** do the same with an entry in `sections`.
- **Change the header messages:** edit `guide` at the bottom.

```js
{
  title: 'Glint3D',
  text: 'Fast, lightweight 3D viewer and renderer.',
  links: [{ label: 'GitHub', url: 'https://github.com/QuinnAho/Glint3D' }],
}
```

## Running it

There is nothing to install and no build step. You need Node 22 or newer for the two helper scripts.

```
node tools/serve.mjs    # open http://localhost:5173
node tools/check.mjs    # clicks through the site in Chrome or Edge, screenshots go to check-output/
```

## How it fits together

| File | What it does |
| --- | --- |
| `content.js` | All the text, links and section order |
| `index.html` | The page frame |
| `styles.css` | All styling, colors and sizes are at the top |
| `scripts/main.js` | Starts everything and connects the parts |
| `scripts/render.js` | Turns `content.js` into page elements |
| `scripts/fluid-sim.js` | WebGL fluid simulation in the hero |
| `scripts/intro-cube.js` | Three.js cube, one icon per page, drag it to turn pages |
| `scripts/intro-pages.js` | The sideways pages and arrow keys |
| `scripts/wheel.js` | One scroll gesture moves one screen or one page |
| `scripts/sheets.js` | The detail sheets. Each has its own link, like `/#projects` |
| `scripts/side-nav.js` | The menu button |
| `scripts/dynamic-guide.js` | The messages in the header |
| `dog/` | The dog animation page at `/dog/`, with its own styles and script. `data.js` and the clips in `media/dog/` are made by a script from the game's recordings |

If WebGL or the Three.js download fails, the cube and fluid step aside and the rest keeps working.

---

## References
- [NVIDIA GPU Gems – Fast Fluid Dynamics Simulation on the GPU](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu)  
- [mharrys/fluids-2d](https://github.com/mharrys/fluids-2d)  
- [haxiomic/GPU-Fluid-Experiments](https://github.com/haxiomic/GPU-Fluid-Experiments)  

---

## License
The code is available under the [MIT license](LICENSE).
