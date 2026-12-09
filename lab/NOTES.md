# Style lab: notes

One scene, Urdu Bazaar in 1933, in five art styles and five arrangements of the lullaby. Open it with `npm run dev` and go to **http://localhost:5173/lab.html**.

- **Keys:** 1–5 art · A–E music · 0 music off · ← → time of day · H hide the menu.
- **Branch:** everything lives on the `style-lab` branch; the game on `main` is untouched.
- **Screenshots:** every style at morning and at pre-dawn, in `lab/screenshots/`.

Speed was measured on this laptop's **integrated AMD Radeon** GPU, a typical weak laptop GPU, not the RTX card. 57 fps is the top of the scale here.

## Art

| Style | Work to convert every scene | Weak laptop / phone (measured) | Main risk |
|---|---|---|---|
| **1. Current (SVG)** | **Lowest.** The drawing kit, the figures and three scenes already exist. About one working session per new scene. Night and dawn would need a repainted pass per scene: a tint over a morning painting is weak. | 57 fps. Light; fine on phones. | It stays a flat 2D painting. Time of day is faked, and the richness depends on hand-drawing every detail in code. |
| **2. 3D sets, paper people** | **Medium.** Each set is blocked in from boxes and extrusions, about 1–1.5 sessions per scene. The people (the game's own figures as cut-outs), the sun, the shadows and the lamps come free. Hotspots would move to 3D picking, a one-time engine job. | 57 fps, including at double pixel density. A phone would want a low setting: no shadows, lower resolution. | The paper people go pale and thin in low light; they need their own lighting. The architecture can look like a model kit unless each set gets real detail. |
| **3. Pop-up book** | **Low to medium.** It reuses the 2D paintings, so the same drawing cost as style 1, plus choosing a depth for each layer. Things that lie on the ground (the mat, puddles) have to become standing flats or lie on the map. | **10–15 fps** at 1600×900 on the integrated GPU, but 57 fps at 1280×720 double density. The stacked paper-edge shadows are drawn by the browser each frame, and how much that costs depends on the browser. | That unpredictable speed. To ship it, the paper edges and shadows should be baked into images (WebGL planes), a one-time rebuild. |
| **4. Stylised 3D** | **High.** Every scene in 3D, and above all **real 3D characters**: modelling, posing, faces that can show feeling in dialogue. Realistically that means Blender and an artist. People built from code shapes stay toy-like, as you can see here. | 57 fps; flat shading is cheap. Phones are fine if shadows are off. | Character art is the big, open-ended cost, and the look moves away from "ink on survey paper" towards a generic indie-game look. |
| **5. Ink etching** | **Medium,** about the same set cost as style 2. People can stay rough, because hatching hides detail. The whole look is one shader. | 57 fps. One extra pass over the screen; phones fine at a lower resolution. | The hatching is drawn on the screen, so when the camera moves the lines slide over surfaces instead of sticking to them. Small text and clues can drown in lines, and with no colour, the red pillar box or the green kite can't carry meaning. |

With no graphics card at all (software rendering), every style ran at about 1 fps. None of them is for machines without a GPU.

## Music

I can't listen to audio. These notes come from how each arrangement is built and from the known weak spots of synthesized instruments. Your ears should decide.

All five were measured and levelled to within about 2 dB of each other, so none wins just by being louder. The bazaar sounds sit about 20 dB under the music, on their own slider.

| Option | What works | What sounds weakest |
|---|---|---|
| **A. Current:** flute over harmonium | Soft and clear; the drone holds the mode; easy on the ear for long play. | The "bansuri" is a plain synth tone with no breathy attack and no slides between notes; the drone never changes. |
| **B. Classical:** sarangi and tanpura | Slow, long held notes that slide into each other. The most raga-like and the most grief-struck, with the tanpura cycling underneath. | A sarangi is the hardest instrument to fake: this one will sound like a synthesized string, buzzy on high notes. The tanpura's buzz is only imitated. |
| **C. 1933 gramophone** | Says "1933" at once (thin sound, crackle, wobble). The seven-beat tabla sways gently. It fits a story told by an old man remembering. | Synthesized tabla sounds like a drum machine, not real tabla strokes. The crackle repeats mechanically, and the thin sound can tire the ear. |
| **D. Punjabi folk:** algoza and dholak | Warmer and brighter, a village feel. The two pipes rub against each other, and the dholak gives it lift. | Too cheerful for a lullaby and a death. The algoza's quick ornaments are only hinted at. It might suit Tanch by day better than this lane. |
| **E. Film score:** piano and strings | Modern indie-game feeling. The chords lift the tune, and the tanpura keeps an Indian base under it. | Western chords (E minor, C, A minor, F) pull Bhairavi towards a generic minor-key film sound. The synthesized piano (no samples allowed) is soft but not convincing. It was also the quietest before levelling. |

## What is simplified in the lab

- **3D sets** are blocked in from boxes and extrusions. Only the signboards and the paving have textures.
- **3D people** are rough shapes (styles 4 and 5) or the game's 2D figures as paper cut-outs (style 2).
- **The pop-up** is built with CSS 3D rather than WebGL, so the signboards keep their real fonts. Its paper edges are stacked CSS shadows, which is what makes it slow at 1600×900.
- **Time of day** is real light in the three 3D styles. In styles 1 and 3 it is a tint and lamp glows laid over the morning painting.
- **Hotspots and puzzles** do not work in the lab, as agreed.
