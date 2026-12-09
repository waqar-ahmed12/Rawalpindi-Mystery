# THE SILENT CITY: the game, its art and its music

*A short brief on what the game is about, how it looks and how it sounds, written from the Phase 1 slice as it now plays. It is safe to give to an artist or a musician: it does not say who the killer is. The full story and its solution are in `design/DESIGN.md`, and every puzzle is in `design/PUZZLES.md`.*

---

## 1. The game

**What it is.** A murder-mystery puzzle game set in Rawalpindi in the monsoon of 1933, played on the real Survey of India map of the city from 1929. You walk the city street by street, look closely, talk to people, read and write letters, and solve puzzles that come out of the place itself: the map, the river, the calendars, the scripts.

**The death.** Before dawn on Friday 21 July 1933, a young Sikh sepoy, Jagat Singh of Tanch, is pulled out of the Lei under the plank bridge at the Ratta ford. His arms and neck are covered in blisters. The police write "drowned, skin disease", and the regiment wants him cremated by noon.

**The detective.** Munshi Karam Ilahi, 24, sits on a mat in Urdu Bazaar writing letters for people who cannot. He grew up with Jagat in Tanch. Three weeks earlier he wrote an English letter for him to a Parsi bookseller at Massey Gate, word for word, without understanding it. He stammers when he speaks and never when he writes.

**The frame.** The story is told in spring 1948. Old Karam tells it to Noor, a girl of thirteen who came from Jalandhar after Partition. Her family now lives in the dead boy's empty house in Tanch, and she has found Karam's ink-marked map hidden in a wall niche.

**What lies underneath.** The case leads to British chemical-weapons trials on Indian soldiers, which were real and stayed secret until 2007, and to a dead man's record of them. The ending is bittersweet and fair to history: the boy gets justice, and the truth waits.

**Rawalpindi is the main character, and Tanch is its heart.** Tanch is the village on the 1929 map that is called Tench Bhatta today. *Bhatta* means brick kiln, and the map shows Tanch's kiln right beside it. Muslim and Sikh families live side by side there, as they did across the city. The cast's faiths are mixed, and no real person is a suspect or a villain.

**Real and invented.** The map, the places and the history are real: the post office lane of 1875, the plank bridge at Ratta, Massey Gate, the gas trials. The characters are fictional except Budhan Bai, and the compound where the trials take place is placed by fiction. Every place carries a short *Then & Now* note on what it was and what it is today.

**Languages.** Urdu in Nastaliq, Gurmukhi, English and Gujarati appear as they were written, on signs and in letters. Punjabi and Pothohari words are used naturally, and the notebook has a glossary.

**How it plays.**

- **The map is the centrepiece.** You pan and zoom the real scan and walk between the places Karam knows. Time passes at walking pace: 267 map pixels to a kilometre, 4.5 km an hour.
- **Scenes** have things to look at and people to talk to. What Karam finds becomes clue cards in his notebook.
- **Puzzles:** 34 in the main story and 6 optional ones, each with three hints written as Karam's own thoughts.
- **Letters** are the signature mechanic. Karam reads them, writes them for others, and remembers what he wrote.

**The Phase 1 slice** covers the 1948 prologue in Urdu Bazaar, finding Tanch on the map, Tanch before dawn with Masi's lullaby, the walk into the city, the plank bridge (the body, the current, the footprints), and, back at the mat, the register of letters.

---

## 2. Art style

**In one line: ink and watercolour on old survey paper, a munshi's sketchbook laid over a 1929 map.**

### The map

- The real scan, cloth-backed and foxed at the folds, shown as Karam's own copy.
- Karam's marks are in iron-gall indigo: hand-drawn circles around the places he knows, handwritten notes beside them ("Ghar · Tanch", "Jagat found here"), and dotted lines for the roads he has walked.
- A wash over the map follows the time of day: blue before dawn, gold at sunrise, amber in the evening, deep blue at night.
- Hovering over a printed name shows how it reads on the 1929 sheet.

### Scenes

- Each scene is a 1600 × 900 painting built from layers, far to near. The layers drift a little as the mouse moves, which gives depth.
- **Washes:** translucent colour with soft, slightly wandering edges, pigment pooled darker along the edge, and uneven density, the way real watercolour dries.
- **Ink:** sepia lines with a slight wobble of the hand, and hatching for shade.
- **Paper:** a warm grain over everything, the menus and notebook included.
- **Light:** each scene has a light of its own, laid over the whole picture.
- **Small signs of life:** kiln smoke, a flickering lamp, a swaying tree, birds, streaks on the river, drizzle, sparks from a grinding wheel. Nothing loud, and all of it stops when the player turns on *reduce motion*.

| Scene | Time and light | What is in it |
|---|---|---|
| **Tanch** | Before dawn. Night still in the west, rose and gold in the east, a thin old moon and the morning star. The lamp in Masi's doorway is the warmest thing on screen. | The brick kiln and its tall chimney still smoking, stacks of green bricks drying under straw, mud-plastered houses with dung cakes on the walls, Masi's blue door with ੴ painted above it, her spinning wheel, the brick-lined well with its pulley, Jagat's lacquered charpai with his green kite on it, a sleeping dog, the cantonment's lights on the horizon, a milestone to Saddar. |
| **Urdu Bazaar, 1933** | Early morning. The sun comes down a side lane from the east; the far end is still in shade. | The 1875 post office with its brick arch and green doors, the red GR pillar box, a haveli with a carved wooden jharoka, Karam's signboard in three scripts, his striped dhurrie, writing desk, register, inkpot and reed pen, the knife-sharpener at his wheel, Ram Lal's jalebi stall, wires with pigeons and a caught kite. |
| **Urdu Bazaar, 1948** | A clear spring morning. | The same lane after Partition: tin trunks painted "Jalandhar" and "Amritsar", bedding rolls, a string of new Pakistan flags, the Pakistan Book Depot and the Jalandhar Sweet House, the Gurmukhi on Karam's sign whitewashed but still readable, old Karam on his mat, Noor holding the map. |
| **The plank bridge at Ratta** | A grey monsoon morning in drizzle. | The iron-and-deodar bridge over the Lei in spate, a strip of khaki pagri caught on a railing bolt, the Ganj Mandi wall across the water with the watchman on top, Ratta's houses and a gurdwara dome on the far bank, the body under a white sheet with army boots showing, the doctor crouched beside it, the Inspector, the constables, the old washerman with his bundles. |

### Palette

| Name | Colour | Used for |
|---|---|---|
| Paper | `#efe3c8` | The page under everything |
| Sepia ink | `#4a3424` | Lines and text |
| Iron-gall indigo | `#2c3a57` | Karam's marks, his thoughts, his handwriting |
| Faded red | `#a5432f` | Brick city blocks as printed, stamps, Urdu on signs |
| Monsoon green | `#6f7f52` | Trees, grass, the register's cloth cover |
| Brick ochre | `#b07a43` | The kiln, brickwork, wood |
| Lei blue-grey | `#8ea7a6` | The river, matched to the map's own river colour |

Each scene then has its own key: pre-dawn indigo, rose and gold at Tanch; warm morning gold in the bazaar; flat wet grey at the river.

### People

- **Figures in the scenes** are ink outlines with flat colour, all drawn from one figure with a set of poses: standing, walking, stooping, pulling a well rope, kneeling, crouching and sitting cross-legged. They wear the clothes of the place and time: kurta and shalwar, dupatta, achkan, waistcoat, dhoti, and khaki uniform with puttees.
- **Portraits** beside the dialogue are three-quarter heads in sepia ink and watercolour. Each is told apart at a glance by face and headwear:

| Who | How you know them |
|---|---|
| Karam (1933) | White pagri with a starched fan at the crown, a thin moustache, a dark waistcoat over a white kurta |
| Karam (1948) | The same pagri, a grey beard, round spectacles |
| Noor | A terracotta dupatta, a plait tied off with a red paranda |
| Masi Harnam | A widow's white dupatta, a lined face |
| Dr Nazir Ahmad | A fez, round spectacles, a short beard, a grey achkan |
| Inspector Lachhman Das | A red police pagri with a khaki band and fan, a handlebar moustache, khaki uniform |
| Baba Fazlu | A loose safa, a white beard |
| Chaudhri Rehmat | A big mustard turban, a full beard, a shawl |
| Bilal | A crocheted white cap, a boy's round face |
| Rustom Mistry | A Parsi pheta, spectacles, a dark coat |

### Documents and screens

- **Typefaces,** all with open licences and bundled with the game:
  - *Spectral* for text
  - *IM Fell English* for printed documents and titles
  - *Kalam* for Karam's handwriting
  - *Courier Prime* for telegrams and police files
  - *Noto Nastaliq Urdu*, *Noto Sans Gurmukhi* and *Noto Sans Gujarati* for the three scripts
- **The interface is made of objects:** a cloth-bound notebook, a ruled ledger, the register's inside cover, letter sheets, a red ink stamp, and tool icons drawn as a hand lens, a folded map, a notebook and a pen box. There is no glow, glossy gradient, glass, neon or emoji, and no rounded "app" buttons.
- **Puzzle drawings:**
  - The body is a plain outline from a doctor's casebook. No wounds are pictured.
  - The footprints are pressed into the mud, and a newer print visibly covers an older one.

### Care and limits

- **Drawn in code.** All the art is drawn in code (SVG). It aims to be clean and consistent rather than painterly. Every drawing lives in its own file in `src/art/`, so a human artist can replace any of it without touching the game.
- **Respect.**
  - No wounds are shown.
  - Religious signs appear only as they really would, such as ੴ painted over a Sikh doorway.
  - Calls to prayer and hymns are never faked (see below).

---

## 3. Music and sound

**The heart is the lullaby.** *Chann Tanch Da* ("Tanch's Moon") is an original lori written for the game in Punjabi/Pothohari. It is shown in Roman letters with the English underneath:

> *Lori lori, chann mereya, / so ja, Tanch de taareya.*
> Lullaby, lullaby, my little moon, / sleep now, little star of Tanch.

Masi hums it to herself at the well before dawn. The same song, as Jagat sang it in his last week, changes meaning in the last chapter.

**How it sounds.**

- **Mode:** close to raag Bhairavi (komal re, ga, dha, ni), with Sa on E.
- **Instruments:** a bansuri-like flute, soft and breathy with a gentle vibrato, over a harmonium drone on Sa and Pa that swells and sways like bellows, in a little reverb.
- **Pace:** unhurried, one phrase at a time.
- **No synthetic voice.** The tune plays and the words appear on screen, verse by verse. Nobody fakes Masi's voice.

**Ambience by place.**

| Place | What you hear |
|---|---|
| Urdu Bazaar | The low murmur of the street, tonga bells now and then, the knife-sharpener's wheel |
| Tanch | A soft wind, early birds |
| The plank bridge | The Lei running high, with a soft hiss over it |

**Effects:**

- Paper and page turns, and the scratch of a nib.
- A rubber stamp when a puzzle is solved.
- Two rising notes (Pa to Sa) when a clue goes into the notebook, and two falling notes (komal re to Sa) when an answer is wrong.
- Footsteps while walking on the map.

**What is never synthesized.** The azaan and gurdwara kirtan. Faking a human call to prayer or a hymn would be disrespectful and would sound false. They appear as captions, and real, licensed field recordings can be added later.

**How it is made.** Every sound is synthesized live in the browser with Tone.js; the game contains no recordings. Music, ambience and effects each have their own volume, and sound starts with the player's first click.

**Still to come** (from the design):

- four lullabies in all
- a theme for each area
- dholak and tabla
- a sarangi-like bowed tone
- the cantonment brass band
- church organ and bells
- pigeons, the mail train's whistle, monsoon thunder

---

## 4. For an artist or musician joining later

- **Art:**
  - `src/art/kit.ts` holds the paper, ink and watercolour effects and the figure.
  - `src/art/tanch.ts`, `lane.ts` and `bridge.ts` hold the scenes.
  - `src/art/portraits.ts` holds the faces.
  - The map tiles are in `public/map/`.
  - A painted scene can replace a drawn one if it keeps the 1600 × 900 frame. The clickable areas are listed in `src/content/script.json`.
- **Sound:**
  - `src/audio/audio.ts` holds the instruments, the lullaby's melody, the ambiences and the effects.
  - The lyrics are in `src/content/lori.json`.
