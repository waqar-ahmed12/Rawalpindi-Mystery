# World notes: Rawalpindi, 1933, as the 1929 map shows it

These notes combine what I read on the 1929 Survey of India map with what the brief and my research say about the history. Anything invented for the game is marked **FICTION**. Anything I could not confirm is marked **UNCONFIRMED**.

Files that go with these notes:

- `research/gazetteer.json`: 377 places read from the map, with pixel coordinates, category, confidence and notes. It also holds traces of the Lei, the railway, Tanch Road, The Mall, Murree Road and the city/cantonment line.
- `research/gazetteer_check.png` and `research/gazetteer_check_*.png`: every reading drawn back onto the map so it can be checked by eye. Green means high confidence, orange medium, red uncertain.
- `research/lei_trace.png`: the automatic trace of the Lei.
- `tools/`: every script used, so the work can be repeated on a sharper scan.

---

## 1. The map itself

| | |
|---|---|
| Title | **Rāwalpindi Guide Map** |
| Publisher | Survey of India, "published under the direction of Brigadier R. H. Thomas, D.S.O., Surveyor General of India, 1929" |
| Survey | "Season 1926-27" (top-left margin) |
| Scale | **3 inches to a mile, 1:21,120**. Contours every 10 feet |
| Magnetic note | "Magnetic Declination about 3°0′ East in 1925 (decreasing by about 3′ annually)" |
| Copy | University of Minnesota, John R. Borchert Map Library, from the Ames Library of South Asia. The cover carries "Purchased by Ames India Library … from Rawalpindi", a 1927 shelf mark, and the Survey of India crest |
| Scan | 5853 × 4048 px, about 96 ppi. Labels in the city are tiny but most can be read with 3× enlargement (`tools/crop.py`) |
| Grid | Lettered columns (A–M, no I) and numbered rows (1–7). Minute ticks of latitude/longitude in the margins: the sheet runs from about 72°59′ to 73°09′E and 33°33′ to 33°40′N |
| Legend (bottom right) | Wells lined/unlined; post office, post & telegraph office, railway station; police station or post; dak bungalow; "important public building with reference number"; bench mark and heights |

### The reference list (left margin)

The most useful thing on the sheet is the printed **Reference List**. It gives each named building a map square, and many buildings also get a **number** that is printed on the map face. In the old city the numbers 1–24 are packed together. I decoded all of them (gazetteer `ref_no`):

| No. | Place | | No. | Place |
|---|---|---|---|---|
| 1 | Municipal Dispensary No. 2 | | 13 | Bhābra Bāzār |
| 2 | Sujān Singh's Garden (Bagh Sardaran) | | 14 | Talwārān Bāzār (swordsmiths) |
| 3 | Sujān Singh's Temple | | 15 | Sarāi Sahgiān |
| 4 | House of R. B. Boota Singh | | 16 | Mochi Bāzār (cobblers) |
| 5 | Shrine of Shāh Chirāgh | | 17 | Singh Sabha (gurdwara) |
| 6 | Damdama Sāhib (gurdwara) | | 18 | Sher Singh Road |
| 7 | Bāzār Kalān | | 19 | Chitiān Hatiān Road |
| 8 | Sanātan Dharm Temple | | 20 | Landa Bāzār |
| 9 | Bazāzān (cloth merchants) | | 21 | Ketiānwāli Masjid |
| 10 | Municipal Dispensary No. 1 | | 22 | Arya Samāj Temple |
| 11 | Sarāfān (goldsmiths/money-changers) | | 23 | Masjid Miān Qutb Dīn |
| 12 | Jain Temple | | 24 | Imperial Bank, City Branch |

Numbers 25–70 are cantonment buildings: officers' messes, the **Lansdowne (35)** and **Elphinstone (36)** cinemas, the Savoy, Kashmir, Grand and Metropole hotels, Denny's High School, the Sandes Soldiers' Home, the Masonic Hall and others. They are all in the gazetteer.

### Georeferencing (how I placed buildings the map doesn't name)

The scale bar gives **≈430 px per mile, ≈267 px per km** (1 px ≈ 3.7 m). The margin ticks give about 417 px per minute of longitude and about 488 px per minute of latitude. As a check, the modern coordinates of the Parsi Cemetery (33.6250 N, 73.0637 E) fall within about 40 px of its printed label. I placed **Lal Haveli** (33.6155 N, 73.0581 E) the same way, at about (3300, 1779), inside the dense blocks east of Rāja Bāzār. It is marked `derived / uncertain` in the gazetteer.

The game uses the scale to set travel time. Walking speed is about 4.5 km/h, so **1 km of map ≈ 13 game minutes on foot**. A tonga is roughly twice as fast.

---

## 2. What the map shows

### The old city ("CITY", squares G.3–G.4, starred as "City Area")

- A dense red block between the **Lei** on the west and the city's eastern nullah. **Circular Road** rings it, and **Rāja Bāzār** runs north–south through its west side.
- Named mohallas: **Imām Bāra, Chan Chirāgh, Saidpuri, Jhangi, Bhābra, Teli, Naya, Workshop**.
- Bazaars, all named by trade: **Kalān, Bazāzān** (cloth), **Sarāfān** (gold/money), **Bhābra, Talwārān** (swords), **Mochi** (shoes), **Landa**.
  - Landa is worth noting. *Landa* (or Mahajani) was the clipped trader's script of Punjab, so a merchant's ledger in this game is written in it.
- The **Jāma Masjid** with Jāma Masjid Road. There are three post & telegraph offices (PTO). A police post sits at each corner (PP A, C, D).
- South of the city wall: the **Civil Hospital, Police HQ, Tahsil, Municipal Office, D.A.V. College**. Beyond the Lei loop are the **Mission College** (Gordon College) and the **Municipal Gardens** (today's Liaquat Bagh).
- **Mai Viro-di-Bann** is printed by name, with a square tank symbol in the north-east of the city. This is the brief's Mai Veero di Banni pond. **Lālā Kaliān Dās Temple** stands beside it.
- **Not printed:** Bohar Bazaar, Purana Qila, Urdu Bazaar, Lal Haveli and Haveli Sujan Singh. Sources place them, and I marked my estimates `derived / uncertain`.
  - Dawn reports that the British opened a post office in 1875 in a narrow street running from Bohar Bazaar to Purana Qila, and that Urdu Bazaar grew around it. The map prints a **PTO just west of Rāja Bāzār**, and the game puts Karam's lane there.

### The Lei (the brief's Leh / Lai)

- The map spells it **"LEI RIVER"** below Northern Command and **"LEI N."** (nullah) on its north-eastern branch near Narāla. Two branches join north of the city near **Danna Saiyidān**.
- Its course, now auto-traced: it passes **Left City Redoubt** and **Ganj Mandi**, reaches the **Ford at Ratta**, makes a big loop round the **Idgāh** (cantonment boundary pillars CB 104–110 are printed along it), passes the **Municipal Gardens** and **Gwāl Mandi**, goes under the railway, and runs on past Marir Hasan and the **Murree Brewery** to the water-mills below **Topi**. Downstream it reaches the Kurang/Soān system.
- **The plank bridge is not drawn.** At the Ratta crossing the map prints only **"Ford"**, where Ratta Road meets the river. Present-day reporting describes the old wooden-and-iron bridge between **Dhoke Ratta and Ganj Mandi**, with girders of iron and deodar. Reports date it to 1890 or 1899 and say it was rebuilt in concrete in 1951.
  - Game decision: the plank bridge stands at the Ratta ford, and the Archive says plainly that the 1929 sheet shows only the ford.
- The brief says the stream was clean: Muslims did wazu in it and Hindus scattered ashes. Its first recorded flood was 1894, and the flood season runs roughly mid-June to mid-August. Monsoon 1933 is therefore the dangerous season.

### Saddar and the cantonment

- The cantonment includes **Sadr Bāzār**, the **Foot Bridge** over the railway, **Massey Gate** (printed "Massey Gate"; the reference list says "Massy Gate"), the **Punch House**, the **Market**, the **GPO**, **Flashman's Hotel**, and **St Paul's (Church of Scotland)**. **The Mall** is listed in squares F.5–G.5.
- Also printed: **Christ Church**, **Victoria and Margalla Barracks**, **H.Q. Northern Command**, the **Law Courts**, the **Jail** and the **Treasury**.
- **Lālkurti Bāzār** is the British Infantry Bazaar. Dawn reports old-timers saying soldiers were paid every Friday, which the brief uses for the alibi puzzle. **R.A. Bāzār** is next to it.
- The **Indian Military Hospital** sits beside the General Parade Ground. This is where the gas-trial casualties were treated.
- The **British Military Hospital** is to the south-west, with **Chauki Bāzār** next to it. Today it is the Combined Military Hospital.
- **"Cemetery"** with cross symbols lies south-east of the BMH. This is the European cemetery, the **Gora Qabristan**, and the Rawalpindi War Cemetery is a consolidated corner of it today.
- There is a **Wireless Station** near Cambridge Barracks, and an **Arsenal** and **Horn Works** further south.
- **"Hythe Lines (under reconstruction)"**: in 1929 a block of lines was being rebuilt.

### Westridge, the race course and the "Air Landing"

- **West Ridge** includes **Roberts, Connaught and Alexander Barracks**, St Mary's Church, an R.C. chapel, the Section Hospital, West Ridge Bāzār, a PTO and **Queen's Gardens**.
- Inside the oval of the **Race Course**, next to the **Polo Ground**, the map prints **"AIR LANDING"**. This confirms the brief's forgotten landing ground. No hangar or mast is drawn.
  - In the Archive the airship story stays **local legend**. There was a real airship mast at Karachi, and the R101 crashed in October 1930.
- **Chaklāla** to the east is a cantonment with a railway station, Buller Barracks and a Detention Hospital, but no aerodrome yet in 1929. That fits RAF Chaklala growing in the early 1930s.
- An **"Acid factory"** is printed beside the railway north-west of Westridge. It is a real 1929 feature.
  - The game uses it only as scenery near the fictional gas compound, and makes **no claim** that it had anything to do with the trials.

### Tanch (at Waqar's request, the heart of the game)

- **Tanch** is a small village of red-washed blocks south-west of the cantonment, on **TANCH ROAD**. The road runs west from the British Military Hospital, past Tanch's northern edge, to a **Kiln** that stands by the road just west of the village.
- A **blue dot** right beside the houses is a **lined well**, according to the map legend.
- **Adra** (Addara) lies just north. **Chauki Bāzār** and the BMH are about 0.7–1 km east. The **rifle ranges** and the Gora Qabristan are to the south-east, and ravines with a stream run to the south-west.
- Today the area is known as **Tench Bhatta**, and *bhatta* means brick kiln. The 1929 sheet shows Tanch with its kiln beside it. This is offered as a **likely origin of the name, not a proven one**.
- Walking from Tanch to Karam's lane via Tanch Road, Chauki Bāzār, Lālkurti, Saddar and the Sadr Road crossing of the Lei measures about **5.8 km on the map, about 75 minutes on foot**.

### Dhoks: who lived where

The map is full of *dhoks* (hamlets). Their names often record a trade:

- **Dhok Lohārān**: the blacksmiths' hamlet (*lohar* = smith), south-east of the cantonment near Topi Park and the Grand Trunk Road. **This settles the brief's "Dhok Kumhara" question:**
  - **Dhok Kumhārān** (*kumhar* = potter) is on the map too, far to the west near Chakra.
  - The game's blacksmith lives in **Dhok Lohārān**. The potters of Dhok Kumhārān can appear as background.
- **Dhok Tarkhānān**: the carpenters' hamlet, north-west of the city. The timber contractor's men come from here.
- **Dhok Maliārān**: the gardeners' hamlet, east.
- Others close to the story: **Dhok Ilāhi Bakhsh, Dhok Mirza, Dhok Kashmiriān, Dhok Dalāi, Dhok Hassu, Dhok Mangtal, Dhok Rāja Singh, Dhok Dheri, Dhok Pothwāri**.

---

## 3. History used in the game (checked)

| Topic | What the sources say | Use in the game |
|---|---|---|
| **Rawalpindi mustard-gas trials** | From the early 1930s, for more than ten years, Porton Down scientists exposed hundreds of British Indian Army soldiers to mustard gas at an installation in Rawalpindi. Soldiers in shorts and cotton shirts went into gas chambers. Many were badly burned, and the worst cases went to the Indian Military Hospital. Long-term effects were not followed up. The scientists wanted to compare Indian and British skin and to find battlefield doses. The story came out in The Guardian (Rob Evans) on 1 September 2007, based on National Archives files. **The exact site of the gas chambers is not known.** | The core of the mystery. The compound's position is **FICTION**: it is placed in the ravines beyond the Westridge rifle ranges. The injuries are shown only through documents, ward records and testimony. |
| **Lal Haveli** | Built in Bohar Bazaar by Dhan Raj Sehgal, a Hindu barrister from a wealthy Jhelum family, for Budhan Bai, a Muslim dancer from Sialkot. Building began in 1922 and they lived there from about 1927 to 1947. Neither changed religion: he built a temple for himself and a mosque for her. Local accounts call her one of the city's richest women and the owner of its only car. Dawn, 2018, and the Express Tribune are the main sources. | Budhan Bai is a real-person ally. Her car is a set-piece. She is never a suspect. |
| **Haveli Sujan Singh** | Built about 1890–93 in Bhabra Bazaar by Rai Bahadur Sujan Singh, a wealthy timber merchant who died in 1901. It has four storeys, carved wooden ceilings and a bridge. From its square tower you can see the minarets and spires of the city. The same family made Bagh Sardaran, which is ref. no. 2 on the map. | The tower puzzle. The family appears only in the background, and no real descendant is a character. |
| **Parsi cemetery** | Founded in January 1898 by the grandsons of two Parsi merchants (the Jussawalla and Bogha families). The gate plaque dates it to "the month of Tir … January 1898". Some tombstones have Gujarati inscriptions and dates in both the Zoroastrian and Christian calendars. Today it lies behind the jewellers' market on Murree Road. | The two-calendars puzzle. I checked the calendar maths (see section 6). |
| **Massey Gate** | An arch in Saddar named after the first commissioner, Col. Charles Massey. Dawn dates it to about 1880. The Dhunjibhoy Jain Public Library was on top, founded by Khan Bahadur Fakirji Dhunjibhoy and run jointly by a Christian, a Parsi and a Jain. The Dhunjibhoy family also ran tonga and mail carriage between Rawalpindi and Kashmir. | Rustom's reading room is near the gate. **FICTION:** Rustom is not the real Dhunjibhoy. |
| **Urdu Bazaar and Purana Qila** | In 1875 a post office opened in the lane from Bohar Bazaar to Purana Qila, and Urdu Bazaar grew around it. Purana Qila is the old core on its hill, where all the bazaars meet. Knife, scissor and axe sharpeners work there, and a temple stands on the top. | Karam's lane. The knife-sharpener's wheel is part of the sound. |
| **1926 riot** | Reuters reported in June 1926 a riot between Muslims and Sikhs over a cinema planned near a mosque. The grain market was destroyed and side streets were looted. 14 were killed and 50 wounded, and troops and police ended it without firing. | Background to the 1926 police file puzzle. The death hidden inside it is **FICTION**. |
| **March 1947** | Clashes in the city began on 5 March 1947, with terrible violence in the surrounding villages and a mass exodus. There are documented acts of protection: Hindu and Sikh survivors remembered a Khaksar leader, Ashraf Khan, helping families leave the city safely. | **Only in the 1948 frame**, through memory, empty houses and an act of sheltering. Nothing graphic, and no community is blamed. |
| **Gora Qabristan** | The CWGC records 257 First World War burials (mostly North-West Frontier operations) and 101 from the Second World War. It is a consolidated corner of the old Christian cemetery near Christ Church, which dates from 1854. Plot references look like "1. A. 4." | **1933 has WWI graves only.** All graves used in puzzles are **FICTIONAL** names, so no real soldier's record is misused. |
| **Lalkurti** | The British Infantry Bazaar, named for the red shirts. Next to it is the R.A. (Royal Artillery) Bazaar. Soldiers were paid on Fridays. | Friday pay alibi puzzle. |
| **Bhabra Bazaar** | Wealthy quarter of the Bhabras, Jain merchants and goldsmiths. Some sources say timber was a main Jain trade. | The Jain moneylender. |

### Sources (to credit in the in-game Archive; paraphrase only)

- The Guardian (Rob Evans, 1 Sep 2007) via VOA, UNI and Wikipedia summaries; UK National Archives (as cited by them)
- CWGC: Rawalpindi War Cemetery
- Dawn: Lal Haveli (2018); the Parsi cemetery (2015, 2024); Rawalpindi's colonial bridges (2019); Urdu Bazaar; Purana Qila; landmarks (2020); Lal Kurti (2025); Saddar (2024); war cemetery (2025)
- The Express Tribune: Lal Haveli; Nullah Leh (2021–2026); the Dhoke Ratta bridge; Sujan Singh Haveli
- The News (TNS): Sujan Singh Haveli (Ammad Ali, 2023; Zulfiqar Ali Kalhoro, 2025)
- Arab News: the Parsi cemetery (2026); pre-Partition Rawalpindi (2026)
- Daily Times (Ammad Ali): the Parsi burial ground; 1947 in Rawalpindi
- ParsiKhabar: "Rawalpindi's Parsi benefactor"
- Papers Past (Reuters wires, June 1926)
- Rawalpindi memoirs on indiaofthepast.org (Yashpal Sethi, Gurpreet Singh Anand), as named in the brief
- Citizens Archive of Pakistan, Oral History Project
- Earlier work: Waqar Ahmed's own **rawalpindi-map-rag** project (a sharper 36 MB scan of this map plus a printed-index list). I used it to cross-check spellings.

---

## 4. Where the brief and the map disagree (the map wins for geography)

| Brief | Map | Decision |
|---|---|---|
| "Leh stream / Lai" | "LEI RIVER", "LEI N." | Map labels and the Archive use **Lei**. Characters call it *Lei* or *the nullah*, and the glossary notes the modern spelling *Leh*. |
| "Dhok Kumhara" (blacksmiths) | **Dhok Lohārān** (smiths), south-east; **Dhok Kumhārān** (potters), west | The blacksmith lives in Dhok Lohārān. |
| Plank bridge, Dhoke Ratta to Ganj Mandi | Only a **Ford** is printed there | The bridge is placed at the ford, and the Archive says so. |
| "Rose Cinema" | The map lists **Elphinstone** and **Lansdowne** cinemas. I could not confirm that Rose Cinema existed in 1933 (**UNCONFIRMED**) | The projectionist works at the **Elphinstone**. The Mission School memory can still mention "Rose" as something a 1948 character says, if wanted. |
| "Chandni Chowk massacre" | **No Chandni Chowk on the 1929 map** | **Not used.** The brief only allowed it if the map shows it. |
| Victim's mother in Gawalmandi | n/a | **Changed at Waqar's request:** the family lives in **Tanch**. Gawalmandi is still a location. |
| "Massey Gate" | "Massey Gate" (face) / "Massy Gate" (list) | "Massey Gate" in the game. |

---

## 5. Things I could not confirm (do not state as fact in-game)

- Exactly where the 1930s gas chambers stood. Wikipedia says the site is unknown. **The game's compound is FICTION.**
- That the Rose Cinema existed by 1933.
- Whether the Dhoke Ratta plank bridge stood in 1933. The reported build dates (1890 or 1899) say yes, but the 1929 sheet shows a ford only.
- The airship link to the "Air Landing" ground. Kept as **local legend**.
- The spelling of the shrine printed near the Lei west of the city. The map face reads like "Bāba Sharab Diāl" and the list scan like "Shaiab".
- The plaque year of the Parsi cemetery. One article prints "Tir 1367". The calendar maths gives **Tir 1267 YZ** for January 1898, so 1367 is probably a typo in the article.

## 6. Calendars and time in July 1933 (computed, used in puzzles)

- **Friday 21 July 1933**: the body is found at dawn. The mean new moon falls on Saturday 22 July, so the night of Thursday 20th to Friday 21st is almost moonless.
- **Friday 30 June 1933**: the earlier pay day, when Jagat dictates the letter to Karam.
- **Parsi (Shahenshahi) calendar**: 12 months of 30 days plus 5 Gatha days, with no leap day, so Navroz slips a day earlier every four years.
  - Navroz fell on **15 Sep 1897** (YZ 1267) and on **7 Sep 1933** (YZ 1303).
  - **21 July 1933 = Roz 18 (Rashne), Mah Bahman, YZ 1302.**
  - January 1–12, 1898 fall in Mah Tir, YZ 1267, which matches the cemetery plaque.
  - The game includes its own printed almanac page, so the puzzle never depends on outside knowledge.
- **Two clocks.** Railway and cantonment clocks kept Indian Standard Time (UTC+5:30). Rawalpindi's local sun time is about **38 minutes behind** that, and the mosques followed the sun. This difference is real and is used in the "bells and azaan" puzzle, which explains it on screen.

## 7. Questions for Waqar

1. Is the Pothohari in the lullabies and dialogue right? I wrote it lightly and you can correct it.
2. Do you know anything about Tanch in the 1930s from family memory: wells, the kiln, a mosque or gurdwara, family names, crops? Real details from you would make Tanch truly alive.
3. Is your 36 MB scan of this map (from the map-rag project) still on your PC? It's about 1.5 times sharper. If you drop it in `assets/map/`, everything re-runs.
