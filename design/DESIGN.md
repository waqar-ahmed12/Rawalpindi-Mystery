# THE SILENT CITY: design document

*A murder-mystery puzzle game set in Rawalpindi, monsoon 1933, played on the real 1929 Survey of India map.*

Status: **draft for Waqar's approval** (Phase 0). Everything here can change. Facts come from `research/world_notes.md`, places and coordinates from `research/gazetteer.json`, and every puzzle is written out with its solution in `design/PUZZLES.md`.

---

## 0. In one paragraph

Before dawn on Friday 21 July 1933, a young Sikh sepoy from the village of **Tanch** is pulled out of the Lei under the plank bridge at the Ratta ford. His arms and neck are covered in blisters. The police write "drowned, skin disease", and the regiment wants him cremated by noon.

**Munshi Karam Ilahi** is a 24-year-old letter-writer, also from Tanch, who sits on a mat in Urdu Bazaar writing letters for people who cannot. He grew up with the dead boy. Three weeks earlier he wrote a letter for him in English to a Parsi bookseller at Massey Gate, and he never understood what it meant.

Over one week, walking the real 1929 city street by street, Karam uncovers British chemical-weapons trials on Indian soldiers and a dead man's secret record of them. He finds out who silenced the boy, and why.

The story is told in spring 1948. An old Karam tells it to Noor, a refugee girl who now lives in the dead boy's empty house in Tanch and has found Karam's ink-marked map in a wall niche.

**Rawalpindi is the main character, and Tanch is its heart.**

---

## 1. Story

### 1.1 What really happened (the truth, hidden from the player until the end)

1. In 1932–33, a fictional "Anti-Gas Experimental Section" runs mustard-gas trials at a closed compound in the ravines beyond the Westridge rifle ranges. Captain Edmund Hale, R.A.M.C., commands it, and the scientific direction comes from Porton Down. The trials are real history; the compound's location is fiction.
   - Volunteers from Indian units are paid a small bonus.
   - The men are told the tests are "for a new ointment against prickly heat".
   - Their consent forms are in English. Each is thumb-printed and countersigned by **Sub-Assistant Surgeon Nazir Ahmad, I.M.D.**, of the Indian Military Hospital, under the words *"The nature of the experiment was explained to the subject in his own language."*
2. **Sepoy Jagat Singh** of Tanch (1st Bn, Pothohar Light Infantry, a fictional unit) volunteers for "Series B" to pay for his mother's roof. After the third exposure he begins a secret record in his own Gurmukhi hand. It lists every man in his series:
   - his name, village and mother's name
   - the date, the chamber, and the clothing worn
   - what they were told, and what happened to their skin and eyes
3. He plans to get the record out through **Rustom Mistry**, a Parsi who keeps a reading room by Massey Gate. Rustom has a cousin, a lawyer in Bombay, who could take it to an Indian member of the Legislative Assembly.
   - Jagat cannot write English, so on **Friday 30 June** he pays Karam two annas to write an English letter to Rustom.
   - The letter talks about "twelve volumes", "four spoiled by water" and a meeting "at the bridge of planks, on the dark night before the new moon, when the mail train whistles".
   - Karam writes it word for word, as he always does, and asks nothing.
4. Jagat also confides in the one educated Indian he trusts at the compound, the kind, soft-spoken Dr Nazir. He asks him to sign the record as a witness, "so the big men in Delhi will believe a sepoy".
   - Nazir understands at once what that record means for him. His own signature is on every lying consent form. He is deep in debt to a Bhabra moneylender for his daughter's dowry, and the debt was cleared last month by a chit from Westridge.
   - If the record comes out, the British will deny everything and blame the native doctor.
5. **Night of Thursday 20 to Friday 21 July (almost no moon).**
   - Nazir leaves his night duty at the Indian Military Hospital at about 2:40 a.m. He tells the orderly Sohna, a frightened boy from Adra, to write the 2 a.m. ward round in the register under his name.
   - He walks to the plank bridge. Jagat arrives carrying an oilcloth packet. Out of caution, it is a **decoy**: old letters. The real record is still hidden in Tanch.
   - Nazir asks for the packet. Jagat refuses and turns to go. They struggle on the wet planks, and Jagat's head strikes the iron bolt-head of the railing. He falls into the swollen Lei.
   - Nazir does not go in after him. He picks up the packet, walks back to the hospital, and is in the ward again by 3:55.
   - Rustom's tonga, held up at the flooded Sadr Road crossing, reaches the bridge after the azaan. Rustom finds no one and leaves frightened.
6. At first light, men coming down to the Lei for wazu find the body caught against the bridge piles.
   - Inspector Lachhman Das, who wants a quiet life, asks the nearest doctor for an opinion. That doctor is Nazir, and he writes *"Drowned. Pemphigus (a skin disease)."*
   - Captain Hale, who knows nothing of the killing but very much wants the blisters unseen, asks the regiment for cremation by noon.
7. Nazir opens the packet and finds old letters. The real record is still somewhere. He goes to Tanch "to comfort the mother" and searches her trunk. He comes to Karam's mat to ask whether the boy left any letters with him.

**Who, how, why, in one line.** Dr Nazir Ahmad caused Jagat's death in a struggle on the plank bridge, let him drown, and covered it up. He did it to stop a record that would expose the lie he had signed a hundred times.

**Why the obvious villain didn't do it.** Captain Hale had easier ways to silence a sepoy: transfer, court-martial, the Official Secrets Act. Hale was also at the Gora Qabristan at dawn, at his brother's grave, which the chowkidar confirms. The player can reason this out.

### 1.2 How it ends (fair to history)

- Karam recovers the real record from the place the dead boy hid it in Tanch: a brick in the old kiln, found through the altered verses of his mother's lullaby.
- At night in Tanch, with the whole village holding lanterns, Karam lays out the evidence. Nazir breaks and confesses, and Inspector Lachhman Das arrests him for the death.
- In court it is called "a private quarrel". **No one ever mentions the gas.**
- Budhan Bai drives the record to Lahore through the night in the only car in the city. The record reaches Delhi and comes back stamped *Secret: not for publication*.
- **The trials go on for ten more years.** That is the truth, and the game does not pretend otherwise.
- Karam had copied every page by hand, the way letter-writers do. He hides his copy and his marked map in the wall niche of the dead boy's mother's house in Tanch.

**Frame (spring 1948).**

- In March 1947, Karam's family and the people of Tanch hid **Masi Harnam** for three nights and walked her to safety. She left for India, and her house stood empty until Noor's family was allotted it. They are refugees from Jalandhar.
- Noor finds the map and the copied pages in the niche and carries them to the old man in the lane whose name is on the map.
- Last scene: Tanch at dusk, children at the well and smoke from the kiln. The village is alive.
- End text: *In September 2007, a reporter found the Porton Down files in the National Archives in London. The men of Rawalpindi had told the truth. Rawalpindi is not silent. No one asked it to speak.*

### 1.3 Beat sheet

| # | Chapter | Days (1933) | Main places (map) | Beats |
|---|---|---|---|---|
| P | **Prologue: The Map** (1948) | spring 1948 | Urdu Bazaar lane (1948) | Noor arrives with the map: "Your name is on this." The 1948 city is changed; new shop signs and the lane are full of refugees. Tutorial: the map and the notebook. Karam: "It was the monsoon of '33…" |
| 1 | **Friday** | Fri 21 Jul | **Tanch**, Tanch Road, the lane, **the plank bridge at Ratta** | Dawn in Tanch: Masi Harnam at the well, the lullaby, Jagat's empty cot. Karam walks to the city. A boy runs up: a sepoy is in the Lei. The bridge: the body, the doctor's verdict, the current, footprints. Back at the mat: Karam finds the letter he wrote for Jagat in his register. **Twist:** the letter was for a Parsi at Massey Gate. |
| 2 | **Twelve Volumes** | Fri–Sat | Massey Gate reading room, Lālkurti, Indian Military Hospital | Rustom is frightened and precise. He decodes the letter with Karam: twelve men, four burned. Friday pay parade at Lalkurti: who saw Jagat on his last evening. First visit to the IMH ward: the orderly Sohna and the kind Dr Nazir. **Twist:** other men in the ward have the same blisters. |
| 3 | **Ashes** | Sat | The cremation ground by the Lei (Municipal Gardens), **Mai Viro-di-Bann**, Purāna Qila | Jagat's cremation, cut short by the regiment. The washerwomen at the Banni. Who was at the river at night? The knife-sharpeners of Purana Qila. Karam reconstructs the time of death from bells, the azaan and the mail train. **Twist:** a second person was on the bridge. |
| 4 | **The Ledger** | Sun–Mon | **Bhābra Bāzār**, Haveli Sujān Singh's tower, **Lal Haveli** | Seth Gyan Chand's Landa ledger shows a debt cleared by "a chit from Westridge". From the haveli tower, Karam finds the hidden compound by matching landmarks to the map. Budhan Bai tests Karam's discretion and becomes an ally. **Twist:** the timber contractor Kartar Singh built the compound and is hiding something. |
| 5 | **Iron** | Tue | **Dhok Lohārān**, the road to Westridge, the **Air Landing** at night | The blacksmith Allah Rakha forged "sealed rooms" and learns what they were for. The tonga route: Chacha Feroze remembers the Captain's night journeys. A secret meeting at the empty landing ground. **Twist:** Rustom was at the bridge that night. |
| 6 | **Two Calendars** | Wed | **Parsi Cemetery**, **Gora Qabristan**, **Elphinstone Cinema** | A Zoroastrian date on a tombstone leads to Rustom's hiding place. In the war-graves register, one man lies under a false name: the Captain's brother. The projectionist's film cans. **Twist:** the Captain has an alibi, and the decoy packet surfaces. It held old letters, so the real record was never on the bridge. |
| 7 | **The Sealed Rooms** | Thu night | The compound, the IMH ward at night, Babu Mohallah | The telegram code ("recovery of documents"). Getting into the compound using the smith's knowledge and the guard timetable. The ward records: Series B, bed numbers, burns. The forged 2 a.m. round. **Twist:** the alibi that cleared Dr Nazir was written by a frightened boy. |
| 8 | **Lori** | Fri 28 Jul | **Tanch** | Masi sings the lullaby the way Jagat sang it to his nephew, with the words changed. The verses map to places on the 1929 map and lead to the kiln. Karam recovers the record. Nazir comes to Tanch at night and the village gathers. Accusation, confession, arrest. Budhan Bai's car drives into the dark. |
| E | **Epilogue** (1948 → 2007) | | the lane, then Tanch at dusk | Noor reads the copied pages. Karam: "Keep it. Someone will ask." Tanch at dusk, then the 2007 text and the last line. |

Running time: about 4–6 hours, plus 1–2 hours of optional "hard archive" puzzles.

---

## 2. Characters (fictional unless marked REAL)

Voices are written to be told apart at a glance. Real words are used naturally and the glossary explains them.

| Character | Who | How they speak | Secret / role |
|---|---|---|---|
| **Munshi Karam Ilahi** (24) | Letter-writer in Urdu Bazaar, son of a Tanch kiln-hand. He learned English at the Mission School, Gurmukhi from Jagat's family, and a little Gujarati from Rustom. He walks Tanch Road every dawn. | A stammer in speech, which the text shows as repeated first syllables only when he is under strain. In writing he is fluent, exact and warm. His inner thoughts, which are also the hints, are in his handwriting. | The player. He doubts himself because people overlook him. |
| **Jagat Singh** (22, dead) | Sepoy, Tanch boy, Karam's "little brother" since they flew kites on the kiln roof. | Heard only through memory, his record, and the altered lullaby. | Kept the record and hid it in Tanch. |
| **Masi Harnam Kaur** (50s) | Jagat's mother, a widow who spins cotton. She cannot read. | Pothohari, short sentences, proverbs, blessings and curses in one breath. | The heart of the game. She holds the lullaby without knowing it holds the key. |
| **Noor Fatima** (13, 1948) | Refugee from Jalandhar, living in Masi Harnam's old house in Tanch since autumn 1947. | Quick, curious and blunt. Her Punjabi is from the other Punjab, and old Karam teases her accent. | She found the map and the copied record. She wants to go to school. |
| **Rustom Framroze Mistry** (46) | Keeps the Mistry Reading Room near Massey Gate. Gujarati Parsi. | Precise English with Gujarati asides and dry jokes. Always says the date in both calendars. | Jagat's planned conduit. He was at the bridge after the azaan and is ashamed he came late. |
| **Seth Gyan Chand** (60) | Jain moneylender, Bhabra Bazaar. | Courteous, slow, numerical. Sweeps the step before he walks (ahimsa). | His ledger, written in Landa script, holds the money trail without his understanding it. |
| **Ustad Allah Rakha** (55) | Blacksmith, Dhok Lohārān. | Pothohari, proud, physical metaphors ("iron doesn't lie"). | Forged steel door-frames and gaskets for "the Sahib's sealed rooms". |
| **Captain Edmund Hale**, R.A.M.C. (38) | Commands the fictional Anti-Gas Experimental Section. | Clipped, logical, never cruel in words. Believes the next war will be fought with gas and that he is saving lives. | His younger brother lies in the Gora Qabristan under the name he enlisted with. Not the killer. |
| **Sub-Asst. Surgeon Nazir Ahmad**, I.M.D. (41) | Doctor at the Indian Military Hospital, from Jhelum. His daughter's wedding is in October. | Gentle Urdu, quotes Ghalib (public domain), calls Karam *beta*. Helpful in every early scene. | **The killer.** |
| **Muhammad Sadiq "Sohna"** (19) | Ward orderly, from **Adra**, the village next to Tanch. | Fast, frightened, swallows his words. | Forged the 2 a.m. round for Nazir. Saw him come back wet. |
| **Sardar Kartar Singh Ahluwalia** (52) | Timber contractor; built the compound and half the Westridge repairs. | Booming, generous, quick to anger. | In 1926 his partner died during the riot (of a heart attack after a quarrel). Kartar forged the partnership deed and paid to have the death listed as a riot death. A red herring with its own resolution. |
| **Dina Nath** (30) | Projectionist, Elphinstone Cinema. | Talks in film titles and reel lengths, and gossips. | Smuggles cigarettes in film cans and agreed to carry Jagat's packet to Lahore. |
| **Babu Nirmal Chandra Ghosh** (45) | Bengali clerk, Northern Command secretariat; lives in Babu Mohallah. | Formal English, Bengali endearments, a joke about the Punjab heat in every sentence. | Knows where the files go: sealed bags to Bombay. Keeps a telegram code book. |
| **Inspector Lachhman Das** (50) | Punjab Police, city kotwali, two years from his pension. | Tired, proverbial, careful. | Wrote "drowned" on the doctor's word. In the end he does the right thing. |
| **Budhan Bai** (REAL) | Lives in Lal Haveli. | Few words, exact, amused. Tests people. | An ally after Karam proves he can keep a secret. Owns the only car in the city. Never a suspect. |
| **Chacha Feroze Din** (60) | Tonga-wallah on the Saddar–City run. | Talks to his horse more than to people. Remembers every turn. | Drove the Captain at night, and drove Rustom on the murder night. |
| Others | Washerwomen at the Banni (Bhagwanti, Zainab, Pritam), the Tanch imam, the knife-sharpener of Purana Qila, a jalebi-seller, a granthi, children. | | Witnesses and colour. |

The faiths of the cast are mixed, as Rawalpindi's were. The killer's faith plays no part in the story, and the game says so in its notes. **No real person is a suspect or a villain.**

---

## 3. Tanch at the heart (Waqar's request)

- **Home.** Every chapter opens with Karam leaving Tanch at dawn or returning at dusk. On the map, the ink line of Tanch Road is the first thing the player draws, and the last.
- **Real geography.** The village blocks, the well in their shared courtyard (the map prints its blue dot among the houses), the kiln to the west on Tanch Road, Adra to the north and the BMH to the east are all where the 1929 map prints them. The game shows the player the actual map label "Tanch" in the first minute.
- **People.**
  - Masi Harnam and Jagat (Sikh) are Tanch people, and so are Karam (Muslim) and his family.
  - Sohna is from Adra next door.
  - The Tanch imam, the potter who supplies the kiln, children at the well, and a grandmother who knows every lullaby.
- **The finale happens in Tanch.** The record is hidden in the Tanch kiln. The village protects it: when Nazir comes at night, Tanch turns out with lanterns.
- **1948.** Noor's refugee family now lives in Masi Harnam's house, so Tanch keeps living. The last image is Tanch at dusk, thriving.
- **Then & Now.**
  - The game says that the area is called **Tench Bhatta** today, and that *bhatta* means kiln. The 1929 map shows the Tanch kiln beside the village; this is offered as the likely origin of the name.
  - It also describes what Tench Bhatta is like now. Waqar, please give me details here.
- **A note in the credits:** *"For Tanch, and for everyone whose village is on a map they have never seen."*

---

## 4. Gameplay

### 4.1 Core loop

Explore the 1929 map → walk to a place (time passes) → look closely, talk, write letters → collect clue cards → solve puzzles → fill in deductions → new places open → next chapter.

### 4.2 The map (centrepiece)

- **The real 1929 map**, shown as Karam's own copy. It is cloth-backed survey paper with folds, and it pans and zooms smoothly through a 4-level tile pyramid.
- **Ink layer.**
  - Places the player has learned about are circled in Karam's iron-gall ink, with handwritten notes ("Masi's house", "Jagat found here").
  - Routes the player walks are drawn as thin dotted lines.
  - Places not yet known are not marked. The player can still look at them on the real map, because exploring the map is a pleasure in itself.
- **Time of day.** A multiply-blend wash goes pale gold at dawn, warm at noon, indigo at night with lamp-dots, and grey when the monsoon rain comes. Rain streaks the glass.
- **Travel.** Click a known place to get a travel card: "On foot, about 25 minutes" or "By tonga, 12 minutes, 2 annas".
  - Time comes from the measured map distance (267 px = 1 km).
  - Some people appear only at certain times: Friday pay, prayer times, the cinema shows, the washing hour at the Banni.
- **Then & Now.** Each place has a short real-history note and a line about what it is today. That is how the game gives Rawalpindi recognition.
- **Free look.** A magnifier shows the scan at full resolution. Hovering over real printed labels from the gazetteer shows their reading and how confident it is, for players who love maps.

### 4.3 Scenes

- Each location is a layered 2D illustration (SVG) with gentle parallax and motion: smoke, cloth, water, birds, rain.
- **Hotspots** carry Karam's handwritten observations. Some become **clue cards** with a small ink stamp.
- 12–18 explorable scenes across the game, plus short vignettes.
- Light changes with time of day.

### 4.4 People and dialogue

- Portraits with three to five expressions.
- Dialogue is written as text, with choices only when the choice matters. Players can **show** a clue card to a person, and some people react.
- Karam's stammer appears only under pressure. He is always fluent when writing.

### 4.5 Letters (signature mechanic)

1. **Write for others.**
   - Clients dictate and Karam turns their words into a proper letter.
   - The player chooses the register and phrasing from offered fragments: respectful, plain, warm, or firm.
   - The wording changes the reply and what people later tell Karam. For example, the orderly's letter to his mother wins his trust only if it is honest.
2. **Read letters** in Urdu (nastaliq), Gurmukhi, English and Gujarati.
   - Karam's reading skill is a real constraint: Gujarati needs the partial alphabet card, and Landa needs the Seth's key.
3. **Spot a forged hand** by comparing strokes.
4. **His own letter.** Karam's register of letters (date, client, addressee, fee, first line) is a searchable book. His memory of what he wrote is a reconstructable text.

### 4.6 Notebook and deduction board

- **Notebook tabs:** Clues · People · Places · Letters · Lori (lyrics as learned) · Glossary · Deductions.
- **Deductions** use fill-in-the-blank sentences in the style of Golden Idol and Obra Dinn, with words unlocked from clues.
  - Example: "On the night of **[Thursday]**, at about **[half past three]**, **[Jagat]** met **[ — ]** on **[the plank bridge]**."
  - A sentence is confirmed only when **three** blanks in a group are right at once. That stops guessing, and the confirmation stamp is satisfying.
- **Accusation (Chapter 8):** present evidence in order to answer when, where, who could, who did, why, and what he did after. Wrong evidence costs nothing but a cut from Masi's eyes.
- **Hints** have three levels: nudge, strong hint, solution. They are written as Karam's own thoughts in his hand and given in a small box, never by a narrator.

### 4.7 Puzzles

There are 33 main puzzles and 6 hard-archive puzzles. Each comes from the story and the place. See `design/PUZZLES.md` for the setup, solution, hints and a fairness check for every one.

Types include map reasoning, river current, calendar conversion, ledger reconciliation, script decoding, logic grids, timetables, sound-to-time, handwriting, mechanical locks, cipher lullaby, and observation.

### 4.8 Difficulty

- Chapters 1–2 are gentle and teach one idea at a time.
- Chapters 3–6 mix ideas.
- Chapters 7–8 are demanding: the accusation needs evidence from every chapter.
- The hard archive is optional.
- A hint costs nothing but a note in the end-of-game "how you solved it" page. There is no punishment.

---

## 5. Multiplayer (Waqar's request; built after the solo game works)

- **Modes.** *Solo* · *Case for two to four* (co-op).
- **Hosting.**
  - One laptop runs `npm run host`, a small Node server bundled with the game that serves the game and a WebSocket room. The other players open the address it shows, e.g. `http://192.168.1.5:5173`, on the same Wi-Fi.
  - Later, a phone can host through a WebRTC peer room, joined by QR code with no server.
- **What is shared:** the casebook (clue cards, deductions, lori lyrics, ink marks on the map) and the time of day.
- **What is personal:** where each player is standing. Players **split up across the city**, one at the Banni and one at the reading room, then meet at the map to pool what they found. Some puzzles get co-op variants:
  - one player at the haveli tower describes landmarks while another reads the map
  - one holds the Gujarati key while another holds the tombstone
- **Agreement.** A deduction is stamped when every player has initialled it. The accusation needs everyone present.
- **Technical groundwork (already in Phase 1).**
  - Every change to the game state goes through a small **action log** (`dispatch(action)`), so the same actions can later be sent over the network.
  - Puzzle logic is pure functions with no screen code, so the host can check answers for everyone.

---

## 6. Locations (all on the 1929 map)

| Scene | Map label / position | Chapter | Notes |
|---|---|---|---|
| **Tanch** (village, well, Masi's courtyard, the kiln) | "Tanch" (2755, 2858); well (2835, 2847); Kiln (2658, 2804) | 1, 8, E | Heart of the game. |
| **Urdu Bazaar lane, Karam's mat** (1933 and 1948) | PTO west of Rāja Bāzār (≈ 3208, 1800) | P, 1–8, E | The hub. |
| **Plank bridge at the Ratta ford** | "Ford" (3062, 1985); Ratta, Ratta Amral, Ganj Mandi | 1, 3 | Crime scene. |
| Massey Gate and Rustom's reading room | "Massey Gate" (3200, 2330) | 2, 6 | |
| Lālkurti Bāzār | (3305, 2825) | 2 | Friday pay. |
| Indian Military Hospital, ward | (2945, 2340) | 2, 7 | |
| Cremation ground by the Lei / Municipal Gardens | (3438, 2097) | 3 | |
| Mai Viro-di-Bann | (3450, 1592) | 3 | Washerwomen. |
| Purāna Qila | derived (≈ 3235, 1745) | 3 | Knife-sharpeners. |
| Bhābra Bāzār, Seth's shop | ref. 13 (3442, 1754) | 4 | |
| Haveli Sujān Singh's tower | derived (≈ 3420, 1765) | 4 | The view puzzle. |
| Lal Haveli | derived (≈ 3300, 1779) | 4, 8 | Budhan Bai, the car. |
| Dhok Lohārān smithy | (4167, 3391) | 5 | |
| Air Landing / Race Course at night | (2730, 2117) | 5 | Eerie empty ground. |
| Parsi Cemetery and prayer hall | (3585, 1513) | 6 | |
| Gora Qabristan | (3093, 2945) | 6 | Near Tanch. |
| Elphinstone Cinema projection booth | ref. 36 (Saddar, F.5) | 6 | |
| The compound (FICTION) | beyond the Westridge rifle ranges (≈ 2360, 1560), near the Acid factory | 7 | |
| Babu Mohallah | Saddar (derived) | 7 | |
| Police HQ, city (the 1926 file) | (3267, 1892) | 3/4 | |

---

## 7. Art direction

- **Look:** ink and watercolour on old survey paper, like a 1930s illustrated map and a munshi's sketchbook.
- **Palette:** limited.

| Name | Hex | Use |
|---|---|---|
| Paper | `#efe3c8` | Survey-paper background |
| Sepia ink | `#4a3424` | Lines and text |
| Iron-gall indigo | `#2c3a57` | Karam's marks |
| Faded red | `#a5432f` | Lal Haveli, Lalkurti, city blocks as printed |
| Monsoon green | `#6f7f52` | Vegetation |
| Brick ochre | `#b07a43` | Kiln, brickwork |
| Lei blue-grey | `#8ea7a6` | River, matched to the map's own river colour |

- **Scenes:** SVG drawn with care. Wobbly hand-inked lines (a slight displacement filter), watercolour washes (turbulence, then displacement, then blur, then multiply), paper grain over everything, and parallax layers. Architecture looks like Rawalpindi: jharokas, carved wooden balconies, brick havelis, colonial verandahs, the kiln chimney.
- **Characters:** stylised ink portraits in three-quarter view, limited colour washes, a few expressions each. Walking silhouettes in scenes.
- **Typography (all open licences, bundled):**
  - *Spectral*: text
  - *IM Fell English*: printed documents and titles
  - *Kalam*: Karam's handwriting. It is an Indian handwriting face, made by the Indian Type Foundry.
  - *Courier Prime*: telegrams and police files
  - *Noto Nastaliq Urdu*, *Noto Sans Gurmukhi*, *Noto Sans Gujarati*: the three scripts
- **UI as objects:** a cloth-bound notebook, ledger pages, letters, a wax seal, a brass compass, an ink bottle. No glow, gradients, glass, neon or emojis, and no rounded "app" buttons.
- **Game feel:**
  - Easing on everything.
  - An ink blot spreads when a deduction is written, and a rubber stamp lands when it is right.
  - Pages turn.
  - Rain beads and slides across the screen.
  - Every effect respects **reduce motion**.
- **Honest limit:** all scene art and portraits are drawn in code. They aim for clean and consistent, not painterly. Every asset that falls short goes on `design/ART_TODO.md` so a human artist can replace it without code changes. Art lives in its own files.

---

## 8. Sound and music

- **Lullabies (lori) are the musical heart.** Four original lullabies, plus folk-style tunes and an ambient theme per area. All lyrics are **original**, in Punjabi/Pothohari (romanized) with English shown underneath. No existing song is quoted.
- **The key lori, "Chann Tanch Da" (Tanch's Moon):**
  - Melody in a Bhairavi-like mode (komal re, ga, dha, ni), slow 7-beat feel (rupak-like), carried by bansuri and a soft harmonium drone.
  - The words appear on screen as Masi sings. **No synthetic singing voice.** The tune is played and the lyrics are shown, exactly as the brief asks.
- **Instruments,** synthesized in the browser with Tone.js:
  - harmonium (reed-like FM with a bellows tremolo)
  - bansuri (sine plus breath noise and vibrato)
  - sarangi-like bowed tone (saw through a formant filter, slow attack)
  - dholak and tabla patterns (membrane synth with pitch bends)
  - cantonment brass band (square and saw brass stack)
  - church organ (additive)
  - church bells (FM bells)
- **Ambience per location:**
  - bazaar murmur (filtered noise bands with amplitude flutter)
  - tonga bells
  - the knife-sharpener's wheel
  - the Lei's water
  - pigeons
  - the train whistle
  - monsoon rain and thunder
- **Not synthesized:** the azaan and gurdwara kirtan. Faking a human call to prayer or hymn would be disrespectful and would sound false. These appear as on-screen sound captions *(the azaan rises from the Jama Masjid)* with a soft swell. `ART_TODO.md` asks for real, licensed field recordings to be added later.
- **Settings:** separate volumes for music, ambience and effects.

---

## 9. Technology

- **Stack:** TypeScript + Vite, with the DOM and SVG for the UI and scenes, a Canvas map viewer, and Tone.js for audio. Tests use Vitest and Playwright.
- **Why not Phaser 3?** This game is documents, letters, scripts and illustrations, not sprites and physics.
  - The browser's own text engine is the only reliable way to render **Urdu Nastaliq, Gurmukhi and Gujarati** correctly. Canvas text in game engines breaks Nastaliq shaping.
  - DOM text gives real text-size settings, selection, screen readers and crisp zoom.
  - SVG art stays sharp at any resolution.
  - The giant map works best as a hand-written tile viewer on a single canvas.
- **Data-driven content.** Story, dialogue, clues, puzzles, places, glossary and lyrics live in `src/content/*.json`, so Waqar can edit text without touching code.
- **State.** One serializable store, changed only through `dispatch(action)`.
  - Saves: 3 slots plus autosave in `localStorage` (wrapped in try/catch).
  - The action log is the multiplayer hook.
- **Settings:** text size, text speed, music/ambience/effects volume, reduce motion, colour-blind-safe highlights (shape plus colour, never colour alone).
- **Debug menu.** The key **`** (backtick) jumps to any scene, chapter or puzzle, unlocks all clues and sets the time.
- **Map tiles.** `public/map/{level}/{col}_{row}.webp` is a 512 px pyramid with 4 levels and 128 tiles, generated by `tools/tile_map.py`.
- **Tests.**
  - Vitest covers every puzzle's logic, the save system and the calendar maths.
  - A Playwright test plays the Chapter 1 slice from the title to the end of the bridge scene.
- **Git:** commit after every working step.
- **Targets:** 1080p desktop browser, scaling down to a 1366×768 laptop. Mouse and keyboard; touch is basic for now, with a phone layout coming later.

---

## 10. Build phases

| Phase | Contents | Status |
|---|---|---|
| 0 | Map tiling, gazetteer, world notes, this document, PUZZLES.md | **done (awaiting approval)** |
| 1 | Vertical slice: 1948 prologue, Tanch dawn vignette, the lane, the map screen with the real 1929 map, **the plank bridge** (full location), 3 puzzles (the letter register, the body, the current) plus the footprints if time allows, the notebook, one lullaby, save/load, settings, debug | **in progress tonight** |
| 2 | Chapters 1–3 complete | |
| 3 | Chapters 4–6, the deduction board, the accusation | |
| 4 | Chapters 7–8, the epilogue, the Then & Now archive, credits with sources | |
| 5 | Polish, difficulty tuning, performance, full playtest, phone layout, multiplayer | |

---

## 11. Decisions I made (please confirm or change)

1. **Victim:** Sepoy **Jagat Singh**, Sikh, of Tanch. His mother **Masi Harnam Kaur** lives in Tanch, not Gawalmandi, at your request to centre Tanch.
2. **Killer:** **Dr Nazir Ahmad**. The death happens in a struggle and he lets Jagat drown; it is not a planned execution. He is tragic, surprising and fair, and the Captain is the obvious decoy.
3. **The trials stay secret until 2007**, as in history. The ending is bittersweet: the boy gets justice, but the truth waits.
4. **The compound's location is fiction:** the ravines beyond the Westridge rifle ranges.
5. The unit, the "Anti-Gas Experimental Section", the consent-form detail and the "prickly heat" cover story are **fiction** consistent with the record. The Archive says so.
6. **No trial deaths are invented.** The real files describe severe burns and suffering, so the game shows exactly that.
7. **Elphinstone Cinema**, from the map, replaces Rose Cinema. **No "Chandni Chowk"**, because it is not on the 1929 map.
8. **The listener:** **Noor Fatima**, 13, a refugee girl in Masi's old house in Tanch.
9. Karam keeps his name (**Karam Ilahi**).
10. **The title:** *The Silent City* (working). An alternative is *Chann Tanch Da*.

## 12. Open questions for you

1. Pothohari: will you check the lullaby lyrics and Masi's lines? You'll hear in a second if they're wrong.
2. What do you remember about Tanch: the well, the kiln, family names, a shrine, the crops? Real details would make Tanch truly yours.
3. Is your sharper 36 MB scan of this map still on your PC?
4. Multiplayer: is "same Wi-Fi, one laptop hosts" enough at first?
