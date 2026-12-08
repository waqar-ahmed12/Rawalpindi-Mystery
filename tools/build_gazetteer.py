#!/usr/bin/env python3
"""
Build research/gazetteer.json from hand readings of the 1929 map.

Every entry below was read by eye from the research tiles / zoom crops
(tools/tile_map.py, tools/crop.py). Coordinates are full-map pixels on
assets/map/scan-000.jpg (5853 x 4048). They point at the LABEL (or at the
symbol, where noted), so expect +-30 px; labels usually sit beside their symbol.

confidence:
  high      label clearly legible, spelling certain
  medium    legible but small/worn; spelling probable
  uncertain partly legible or position inferred; do not build hard puzzles on it
source:
  label     printed on the map face
  ref       printed reference list (left margin); "ref_no" is the number on the map
  derived   not printed; position derived from modern coordinates via the map's
            graticule (see research/world_notes.md, "Georeferencing")
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (name as written, category, x, y, confidence, source, notes, ref_no)
E = []


def add(name, cat, x, y, conf="high", src="label", notes="", ref=None):
    E.append((name, cat, x, y, conf, src, notes, ref))


# ---------------------------------------------------------------- old city ---
add("CITY", "district", 3357, 1763, notes="The walled-era city; reference list marks city-area squares with *")
add("Imām Bāra", "mohalla", 3320, 1627)
add("Chan Chirāgh", "mohalla", 3350, 1678, notes="Mohalla Shah Chan Charagh of the brief")
add("Saidpuri", "mohalla", 3422, 1667)
add("Jhangi", "mohalla", 3412, 1723)
add("Bhābra", "mohalla", 3363, 1787, notes="Mohalla and bazaar of the Bhabra (Jain) merchants")
add("Teli", "mohalla", 3422, 1787)
add("Naya", "mohalla", 3345, 1897, notes="Naya Mohalla")
add("Workshop", "mohalla", 3130, 1738, conf="medium", notes="Listed under Mohallas in the reference list")
add("Ganj Mandi", "bazaar", 3130, 1827, notes="Grain market quarter beside the Lei")
add("Rājā Bāzār", "bazaar", 3247, 1813, notes="Printed vertically along the main north-south street")
add("Jāma Masjid", "religious_mosque", 3220, 1717, notes="Symbol just north of label")
add("Jāma Masjid Road", "road", 3303, 1670)
add("Jhaniānwāli Road", "road", 3220, 1627)
add("Circular Road", "road", 3300, 1835, notes="Rings the city; also printed NE at 3460,1660")
add("Hamilton Ganj Road", "road", 3183, 1768)
add("Ganj Road", "road", 3160, 1805, conf="medium")
add("Ratta Road", "road", 3170, 1915)
add("Kachahri Road", "road", 3300, 1975, conf="medium")
add("Old Kachahri Road", "road", 3420, 1940, conf="medium")
add("Sadr Road", "road", 3208, 2000, notes="City-Saddar road, printed vertically")
add("Govt High School", "school", 3157, 1692)
add("PTO (Jama Masjid)", "civic_post", 3253, 1695, notes="Post & telegraph office symbol; one of three city PTOs")
add("PTO (Raja Bazar)", "civic_post", 3208, 1800, notes="Post & telegraph office west of Raja Bazar; game home of Karam's lane")
add("PTO (Circular Road)", "civic_post", 3392, 1837)
add("PP (A)", "civic_police", 3120, 1778, notes="City police post A")
add("PP (C)", "civic_police", 3513, 1730, notes="City police post C")
add("PP (D)", "civic_police", 3370, 1963, notes="City police post D")
add("Civil Hospital", "hospital", 3248, 1873)
add("Police H Q", "civic_police", 3267, 1892, notes="Police headquarters, city")
add("Tahsil", "civic", 3245, 1910)
add("Municipal Office", "civic", 3200, 1935)
add("D A V College", "school", 3347, 1937)
add("Remount Stables", "military", 3127, 1873)
add("Mai Viro-di-Bann", "water_tank", 3450, 1592, notes="Mai Veero di Banni of the brief; square tank symbol at 3392,1597")
add("Lālā Kaliān Dās Temple", "religious_temple", 3490, 1607, notes="Temple symbol near ref. no. 1")
add("Bāba Sharab Diāl (?)", "religious_shrine", 3150, 1605, conf="uncertain",
    notes="Shrine. Map face reads like 'Sharab'; reference list scan reads 'Shaiab'. Spelling unresolved")
add("Idgāh (City)", "religious_idgah", 3300, 1495, conf="medium")
add("Idgāh (Gwāl Mandi)", "religious_idgah", 3323, 2072)
add("Municipal Gardens", "garden", 3438, 2097, notes="Today's Liaquat Bagh area")
add("Mission College", "school", 3427, 2012, notes="Gordon Mission College")
add("Mission Hospital", "hospital", 3590, 1990)
add("Islāmia School", "school", 3563, 2107)
add("Horse fair (March)", "other", 3530, 1875)
add("Veterinary Hospital (Civil)", "hospital", 3635, 1903)
add("Leper Asylum", "hospital", 3700, 1710)
add("Parsi Cemetery", "cemetery", 3585, 1513, notes="Label; enclosure symbol just west, approx 3470,1520 (see georeferencing check)")
add("Octroi Post (Murree Road)", "civic", 3545, 1530, conf="medium")
add("Octroi Post (north)", "civic", 3440, 1448, conf="medium")
add("Right City Redoubt", "military_fort", 3800, 1552)
add("Left City Redoubt", "military_fort", 3170, 1455)
add("Khalsa High School", "school", 3520, 1363)
add("Sanātan Dharm High School", "school", 3400, 1393)
add("Water Works", "water", 3495, 1240)
add("Workshop (NWR, city edge)", "industry", 3130, 1738, conf="medium")
add("Ratta Amral", "settlement", 3010, 1852)
add("Ratta", "settlement", 3022, 2020, notes="Dhoke Ratta of the brief")
add("Ford (Ratta)", "water_ford", 3062, 1985,
    notes="Ford where Ratta Road meets the Lei. The plank bridge of local memory is not drawn; the game places it here")
add("Ford (Left City Redoubt)", "water_ford", 3080, 1412, conf="medium")

# ------------------------------------------------------ city reference nos ---
REF_CITY = {
    1: ("Dispensary, Municipal No. 2", "hospital", 3433, 1621),
    2: ("Gardens, Sujān Singh's", "garden", 3220, 1640),
    3: ("Temple, Sujān Singh", "religious_temple", 3237, 1665),
    4: ("Boota Singh R. B., House", "house", 3380, 1705),
    5: ("Shrine, Shāh Chirāgh", "religious_shrine", 3335, 1715),
    6: ("Shrine, Damdama Sāhib", "religious_gurdwara", 3233, 1747),
    7: ("Bāzār, Kalān", "bazaar", 3272, 1766),
    8: ("Temple, Sanātan Dharm", "religious_temple", 3294, 1743),
    9: ("Bāzār, Bazāzān", "bazaar", 3308, 1757),
    10: ("Dispensary, Municipal No. 1", "hospital", 3357, 1745),
    11: ("Bāzār, Sarāfān", "bazaar", 3377, 1738),
    12: ("Temple, Jain", "religious_temple", 3407, 1760),
    13: ("Bāzār, Bhābra", "bazaar", 3442, 1754),
    14: ("Bāzār, Talwārān", "bazaar", 3287, 1783),
    15: ("Sarāi Sahgiān", "other", 3313, 1783),
    16: ("Bāzār, Mochi", "bazaar", 3267, 1793),
    17: ("Shrine, Singh Sabha", "religious_gurdwara", 3278, 1817),
    18: ("Sher Singh Road", "road", 3278, 1839),
    19: ("Chitiān Hatiān Road", "road", 3408, 1822),
    20: ("Bāzār, Landa", "bazaar", 3363, 1838),
    21: ("Masjid, Ketiānwāli", "religious_mosque", 3418, 1847),
    22: ("Temple, Arya Samāj", "religious_temple", 3385, 1868),
    23: ("Masjid, Miān Qutb Dīn", "religious_mosque", 3352, 1873),
    24: ("Bank, Imperial (City Branch)", "commercial", 3317, 1873),
}
for n, (name, cat, x, y) in REF_CITY.items():
    add(name, cat, x, y, conf="high", src="ref", notes=f"Number {n} printed on the map; name from the reference list", ref=n)

# -------------------------------------------- places the map does not name ---
add("Lal Haveli (Sehgal Haveli)", "house", 3300, 1779, conf="uncertain", src="derived",
    notes="Not printed. From modern coords 33.6155N 73.0581E via graticule; lies in Bohar Bazaar per sources")
add("Bohar Bazaar", "bazaar", 3270, 1760, conf="uncertain", src="derived",
    notes="Not printed. Placed around Lal Haveli; named after a banyan (bohar) tree")
add("Purāna Qila", "mohalla", 3235, 1745, conf="uncertain", src="derived",
    notes="Not printed. The original town on its hill; Urdu Bazaar runs from Bohar Bazaar to Purana Qila")
add("Urdu Bazaar (post office lane, 1875)", "bazaar", 3215, 1790, conf="uncertain", src="derived",
    notes="Not printed. Game location of Karam's mat, beside the printed PTO west of Raja Bazar")
add("Haveli Sujān Singh", "house", 3420, 1765, conf="uncertain", src="derived",
    notes="Not printed. In Bhabra Bazaar; placed between ref. 11 and 13")

# ------------------------------------------------------- Saddar & cantonment ---
add("Sadr Bāzār", "bazaar", 3190, 2226)
add("Fire Station", "civic", 3130, 2245)
add("Foot Bridge", "bridge", 3177, 2185, notes="Over the railway between Sadr and Gwal Mandi")
add("Gwāl Mandi", "mohalla", 3337, 2140, notes="Gawalmandi")
add("St Andrew's Church (C. of E.)", "religious_church", 3367, 2157)
add("Nicholson Road", "road", 3335, 2178)
add("North Transport Lines (Camel)", "military", 3450, 2205)
add("Clothing Depot", "military", 3300, 2243)
add("Bakery, I.A.S.C.", "military", 3270, 2265, conf="medium")
add("Transport Office", "military", 3345, 2268, conf="medium")
add("Ice Factory", "industry", 3300, 2285)
add("Market, Cantonment", "bazaar", 3280, 2303)
add("Massey Gate", "landmark", 3200, 2330, notes="Printed 'Massey Gate' on the face, 'Massy Gate' in the list")
add("Punch House", "other", 3225, 2355)
add("Supply Depot", "military", 3390, 2350)
add("Ice Factory (Murree Rd)", "industry", 3510, 2313)
add("Power House", "industry", 3515, 2337)
add("Marir Hasan", "settlement", 3515, 2350)
add("H Q N Command", "military", 3550, 2425, notes="Northern Command headquarters")
add("Lei River", "water_river", 3675, 2430, notes="Printed 'LEI RIVER' here and 'LEI N.' near Narala")
add("General Post Office (GPO)", "civic_post", 3120, 2430)
add("District H Q", "military", 3310, 2430)
add("C. M. A.'s Office", "military", 3325, 2465)
add("Club (Rawalpindi)", "other", 3020, 2500)
add("Wesleyan Church", "religious_church", 3040, 2515)
add("Telephone Exchange", "civic", 3010, 2552)
add("Flashman's Hotel", "commercial_hotel", 3235, 2492)
add("St Paul's Church (Church of Scotland)", "religious_church", 3255, 2522)
add("Cricket Ground", "other", 3155, 2515)
add("Creagh Road", "road", 3360, 2545)
add("Brigade H Q", "military", 3370, 2570)
add("Commissioner's House", "civic", 3545, 2550)
add("I. A. S. C. Training Establishment", "military", 3435, 2600)
add("Civil Lines", "district", 3530, 2580)
add("Police Lines", "civic_police", 3585, 2600)
add("Army Sports Ground", "other", 3170, 2585)
add("Artillery Parade Ground", "military", 3090, 2590)
add("Christ Church (C. of E.)", "religious_church", 3190, 2620)
add("Napier Road", "road", 3175, 2638)
add("Imperial Bank", "commercial", 3385, 2610)
add("Margalla Barracks", "military", 3005, 2670)
add("Victoria Barracks", "military", 3170, 2695)
add("R. A. Bāzār", "bazaar", 3000, 2595, conf="medium")
add("Law Courts", "civic", 3540, 2713)
add("Jail", "civic", 3660, 2730)
add("Treasury", "civic", 3520, 2763)
add("Theatre", "commercial", 3140, 2766)
add("Church Road", "road", 3290, 2790)
add("PTO (Lalkurti)", "civic_post", 3185, 2760)
add("Lālkurti Bāzār", "bazaar", 3305, 2825, notes="British Infantry Bazaar")
add("Family Hospital", "hospital", 3175, 2813)
add("Cambridge Barracks", "military", 3480, 2798)
add("Veterinary Hospital (Military)", "hospital", 3400, 2843)
add("Wireless Station", "civic", 3550, 2873)
add("Bde House", "military", 3610, 2813)
add("Forest Office", "civic", 3725, 2818)
add("Flagstaff House (G.O.C. in C., N.C.)", "military", 3710, 2850)
add("Park House", "military", 3670, 2893)
add("Circuit House", "civic", 3770, 2888)
add("Park Lodge", "military", 3890, 2866)
add("Golf Course", "other", 3565, 2928)
add("Octroi Post (Grand Trunk Rd)", "civic", 3650, 2913, conf="medium")
add("Murree Brewery", "industry", 4040, 2840)
add("I. A. O. C. Quarters", "military", 3320, 2948)
add("Institute", "military", 3315, 3008)
add("Lascar Lines", "military", 3250, 3038)
add("Medical Mobilisation Store", "military", 3540, 3028)
add("Arsenal", "military", 3555, 3113)
add("Horn Works", "military", 3570, 3205)
add("Rifle range (Arsenal)", "military_range", 3440, 3205)
add("Hythe Lines (under reconstruction)", "military", 3475, 3363, notes="Printed 'under reconstruction' in 1929")
add("Topi Park", "garden", 3850, 3010)
add("Grand Trunk Road", "road", 3740, 3128)
add("Attock Oil Company Ltd (refinery)", "industry", 3870, 3648)

# ----------------------------------- Tanch, Adra and the BMH (south-west) ---
add("Tanch", "settlement", 2755, 2858,
    notes="Village of red-washed blocks around 2780-2837,2838-2877; lined well (blue dot) at 2835,2847. Today: Tench Bhatta area")
add("Well (Tanch)", "water_well", 2835, 2847, notes="Blue dot = lined well, per the map legend")
add("Tanch Road", "road", 2735, 2790, notes="Runs west from the British Military Hospital past Tanch's north side to the kiln")
add("Kiln (Tanch)", "industry", 2658, 2804, notes="Kiln beside Tanch Road, west of Tanch; 'bhatta' = kiln")
add("Adra", "settlement", 2813, 2728, notes="Addara; built-up block north of Tanch")
add("Chauki Bāzār", "bazaar", 2980, 2863)
add("British Military Hospital", "hospital", 3027, 2820, notes="Today's Combined Military Hospital (CMH)")
add("Rifle ranges (BMH)", "military_range", 2965, 2948)
add("Cemetery, European (Gora Qabristan)", "cemetery", 3093, 2945,
    notes="Green enclosure with cross symbols; label 'Cemetery' at 3115,2958. War cemetery lies within it today")
add("Lawrence Lines", "military", 2855, 2605)
add("Vaughan Lines", "military", 2840, 2565)
add("Reading Road", "road", 2950, 2655, conf="medium")
add("Uniacke Road", "road", 3010, 2660, conf="medium")

# ------------------------------------------- Westridge, race course, west ---
add("West Ridge", "district", 2385, 1880)
add("Roberts Barracks", "military", 2270, 1840)
add("St Mary's Church (W. Ridge)", "religious_church", 2350, 1830)
add("Connaught Barracks", "military", 2460, 1820)
add("Wesleyan Church (W. Ridge)", "religious_church", 2510, 1755)
add("City Road", "road", 2470, 1785)
add("Reservoir (W. Ridge)", "water", 2550, 1798)
add("R. C. Chapel", "religious_church", 2580, 1823)
add("Section Hospital", "hospital", 2630, 1863)
add("Alexander Barracks", "military", 2410, 1918)
add("Kitson Road", "road", 2400, 1860, conf="medium")
add("Bāzār Road (W. Ridge)", "road", 2420, 1940, conf="medium")
add("PTO (W. Ridge)", "civic_post", 2510, 1958)
add("West Ridge Bāzār", "bazaar", 2510, 1993)
add("Officers Qrs", "military", 2380, 2050)
add("Reservoir & Ziārats (W. Ridge)", "religious_shrine", 2120, 1895, conf="medium")
add("Grass Farm", "other", 2230, 1985)
add("Pumping station (W. Ridge)", "water", 2650, 1940)
add("Dhobi Ghāt", "water", 2615, 1965)
add("Queen's Gardens", "garden", 2632, 1985)
add("Polo Ground", "other", 2730, 2068)
add("Air Landing", "airfield", 2730, 2117, notes="Printed inside the race-course oval; no hangar or mast is drawn")
add("Race Course", "other", 2740, 2165)
add("N. W. R. Hospital", "hospital", 2810, 2097)
add("Rest Camp", "military", 2920, 2125)
add("Railway Station (Passenger)", "rail", 3020, 2140)
add("Goods (yard)", "rail", 2965, 2080)
add("Palmer Lines", "military", 2960, 2195)
add("N. W. R. Quarters (Sadr)", "rail", 3050, 2205)
add("Cavalry Parade Ground", "military", 2830, 2222)
add("Peshāwar Road", "road", 2650, 2210)
add("R E Mess", "military", 2560, 2215)
add("Recruiting Office", "military", 2760, 2280)
add("C. R. E. Office", "military", 2930, 2290)
add("General Parade Ground", "military", 2810, 2335)
add("Indian Military Hospital", "hospital", 2945, 2340,
    notes="Where injured gas-trial subjects were treated (sources: Guardian 2007; now Military Hospital Rawalpindi)")
add("South Transport Lines", "military", 2700, 2445)
add("Broadfoot Lines", "military", 2690, 2465)
add("Edwardes Lines", "military", 2915, 2440)
add("Assaye Lines", "military", 2765, 2525)
add("Acid factory", "industry", 2522, 1622, notes="Beside the railway north-west of Westridge")
add("Rifle ranges (Westridge)", "military_range", 2380, 1550)
add("Cemetery (Westridge)", "cemetery", 2696, 1641, notes="Probably 'Cemetery, European E.3' of the reference list")
add("Dhok Mangtal", "settlement", 2830, 1652)
add("Brick kilns", "industry", 3050, 1590)
add("N. W. R. Quarters", "rail", 2700, 1722)
add("N. W. R. Workshops", "rail", 2805, 1797)

# ------------------------------------------------------------- dhoks (N) ---
for nm, x, y, c in [
    ("Dhok Hassu", 2650, 1475, "high"), ("Dhok Saffu", 2885, 1300, "high"), ("Dhok Dalāi", 3160, 1495, "high"),
    ("Dhok Mirza", 3650, 1730, "high"), ("Dhok Khaba", 3580, 1792, "medium"), ("Dhok Khabiān", 3690, 1875, "medium"),
    ("Dhok Ilāhi Bakhsh", 3595, 1945, "high"), ("Dhok Kashmiriān", 3870, 2205, "high"),
    ("Dhok Rām Singh", 2840, 322, "high"), ("Dhok Chaudhri", 2740, 390, "medium"), ("Dhok Saiyidān", 3325, 535, "high"),
    ("Dhok Bābu", 3455, 522, "medium"), ("Dhok Dāwar", 2830, 728, "medium"), ("Dhok Ghāzi", 2920, 878, "medium"),
    ("Dhok Bajāliān", 3145, 928, "medium"), ("Dhok Kashmiri", 3400, 933, "high"), ("Dhok Khillu Khān", 3720, 975, "medium"),
    ("Dhok Naju", 3035, 990, "medium"), ("Dhok Nūr", 3055, 1093, "high"), ("Dhok Jhatān", 3125, 1093, "medium"),
    ("Dhok Tarkhānān", 2930, 1203, "high"),
    ("Dhok Landa Mastāl", 2207, 587, "medium"), ("Dhok Nādra", 2380, 627, "medium"), ("Dhok Pothwāri", 1920, 1100, "medium"),
    ("Dhok Ahmad", 804, 799, "medium"), ("Dhok Shāh Bulāki", 895, 1805, "uncertain"), ("Dhok Jahāngir Khān", 1167, 1777, "medium"),
    ("Dhok Pirān (W)", 1110, 2220, "uncertain"), ("Dhok Shekhpur", 885, 2232, "uncertain"),
    ("Dhok Kumhārān", 1195, 2363, "high"), ("Dhok Dalim", 1122, 3586, "uncertain"),
    ("Dhok Mandu Gujar", 1627, 2815, "medium"), ("Dhok Saiyidān (SW)", 2347, 2821, "medium"),
    ("Dhok Rāja Singh", 2690, 3040, "high"), ("Dhok Rajiān", 2720, 3186, "medium"), ("Dhok Dheri", 3130, 3120, "high"),
    ("Dhokān", 3212, 3216, "medium"), ("Dhok Kathāna", 3240, 3518, "medium"), ("Dhok Rāja Fazal Dād", 2715, 3638, "medium"),
    ("Dhok Garja", 1520, 3468, "medium"), ("Dhok Lakkhan", 1993, 3468, "medium"), ("Dhok Birisn (?)", 2353, 3577, "uncertain"),
    ("Dhok Babi", 4655, 1582, "high"), ("Dhok Maliārān", 4550, 1680, "medium"), ("Dhok Kasbiān", 4665, 1683, "medium"),
    ("Dhok Lilihāl", 4590, 1832, "high"), ("Dhok Gangāl", 5125, 1832, "high"), ("Dhok Kurāl", 5230, 1902, "medium"),
    ("Dhok Pirān", 4095, 1965, "medium"), ("Dhok Mohra Malāl", 4340, 337, "medium"), ("Dhok Rahīm Shāh", 4193, 631, "medium"),
    ("Dhok Hayāt (NE)", 4860, 764, "medium"),
    ("Dhok Lohārān", 4167, 3391, "high"), ("Dhok Hayāt (SE)", 4160, 3424, "medium"), ("Dhok Fazal Bakhsh (?)", 4193, 3445, "uncertain"),
    ("Dhok Attar Singh", 4127, 3299, "medium"), ("Dhok Bariān", 4127, 3579, "medium"), ("Dhok Naiāri", 4433, 3072, "medium"),
    ("Dhok Chaudhri (SE)", 4413, 3144, "medium"), ("Chhapadwāli Dhok", 4340, 3519, "uncertain"), ("Dhok Natha", 4873, 3511, "medium"),
    ("Dhok Siddiqi", 4907, 3628, "uncertain"), ("Dhok Mai Nawāb", 5300, 3615, "medium"), ("Dhok Kashmiri (SE)", 5300, 3335, "uncertain"),
    ("Dhok Batwāl", 5287, 3408, "uncertain"),
]:
    n = "Dhok Loharan: the blacksmiths' hamlet (lohar = smith). Brief's 'Dhok Kumhara' resolved: Kumharan (potters) is west, Loharan (smiths) is south-east" \
        if nm == "Dhok Lohārān" else ("Potters' hamlet (kumhar = potter)" if nm == "Dhok Kumhārān" else
        ("Carpenters' hamlet (tarkhan = carpenter)" if nm == "Dhok Tarkhānān" else
        ("Gardeners' hamlet (mali = gardener)" if nm.startswith("Dhok Maliārān") else "")))
    add(nm, "settlement_dhok", x, y, conf=c, notes=n)

# -------------------------------------------------------- villages, misc ---
for nm, x, y, c in [
    ("Mastāl", 2645, 298, "high"), ("Baqar Thola", 3250, 345, "medium"), ("Narāla", 3615, 382, "high"),
    ("Dāwar", 2900, 645, "high"), ("Danna Saiyidān", 3190, 743, "medium"), ("Danna Dalāl", 3390, 775, "medium"),
    ("Danna Hardo", 3445, 805, "medium"), ("Pandora", 3540, 838, "high"), ("Sarān", 3650, 1290, "medium"),
    ("Tahliān", 4040, 1293, "medium"), ("Lunda", 2473, 467, "medium"), ("Ban Mohra", 2240, 920, "medium"),
    ("Surāin", 2387, 940, "high"), ("Bokra", 1827, 1127, "high"), ("Maira Sambal Jafar", 1380, 327, "medium"),
    ("Badia Rustam Khān", 1567, 337, "medium"), ("Maira Sambal Akka", 1195, 332, "uncertain"), ("Mira Dhok", 895, 741, "medium"),
    ("Tomar", 1058, 1759, "medium"), ("Shekhpur", 740, 2323, "high"), ("Chakra", 1327, 2608, "high"),
    ("Chak Jalāldin", 2233, 2935, "medium"), ("Rajaori", 2650, 3173, "medium"), ("Jhaurān", 2780, 3208, "medium"),
    ("Tahli Mohri", 3000, 3090, "high"), ("Tulsa", 3135, 3331, "high"), ("Mission Bungalow", 3035, 3333, "high"),
    ("Kotha Khurd", 2655, 3473, "high"), ("Kathāna", 3045, 3566, "medium"), ("Dhamān", 3075, 3648, "medium"),
    ("Lakkhan", 2247, 3308, "high"), ("Garja", 1387, 3388, "high"), ("Mohri Ghazan", 2567, 3572, "medium"),
    ("Mohra Chhappar", 2180, 3711, "medium"), ("Dhamiāl", 2380, 3728, "high"), ("Kotha Kalān", 3955, 3690, "high"),
    ("Khanna Dak", 4960, 1360, "high"), ("Tarlāi", 5360, 1615, "medium"), ("Tarlāi Khurd", 5375, 2330, "medium"),
    ("Kurāl", 5200, 2090, "medium"), ("Chaklāla (village)", 4495, 2140, "high"), ("Sohān", 4347, 500, "high"),
    ("Khanna Kāk", 4373, 896, "high"), ("Shakriāl", 4427, 1027, "high"), ("Pandori", 4807, 593, "medium"),
    ("Sahāna", 5313, 613, "medium"), ("Jaba Teli", 5200, 880, "uncertain"), ("Jabbikot", 5040, 2590, "high"),
    ("Topi", 4140, 2997, "medium"), ("Jaliār", 5287, 2815, "uncertain"),
]:
    add(nm, "settlement", x, y, conf=c)

for nm, cat, x, y, c, n in [
    ("Ziārat Shāh Koh Qāf Bādshāh", "religious_shrine", 3310, 805, "medium", ""),
    ("Ziārat Bābā Pīr Sāhib", "religious_shrine", 2647, 540, "medium", ""),
    ("Ziārat Miān Faqīr", "religious_shrine", 2880, 1022, "uncertain", ""),
    ("Ziārat Pīr Md Shāh", "religious_shrine", 2400, 1067, "medium", ""),
    ("Ziārat Shāh Abdullāh Biābāni", "religious_shrine", 4835, 1388, "medium", ""),
    ("Ziārat Sāin Nānga Faqīr", "religious_shrine", 4887, 653, "medium", ""),
    ("Pīr Ziārat (Dhamial)", "religious_shrine", 2453, 3752, "uncertain", ""),
    ("Agricultural Station", "other", 3905, 915, "high", ""),
    ("Pumping station (N)", "water", 2940, 1355, "high", ""),
    ("Pumping station (Khanna)", "water", 5000, 1513, "high", ""),
    ("Haripur Road Redoubt", "military_fort", 1507, 433, "medium", ""),
    ("Right West Curtain", "military_fort", 2147, 2781, "medium", ""),
    ("Left West Curtain", "military_fort", 2360, 2908, "medium", ""),
    ("One Tree Hill", "landmark", 1231, 2286, "medium", ""),
    ("Bokra RS", "rail", 1533, 1403, "medium", "Railway station"),
    ("Tower Reservoir", "water", 4095, 1950, "medium", ""),
    ("McGregor Lines", "military", 4150, 2097, "high", ""),
    ("William Avenue", "road", 4420, 2000, "medium", ""),
    ("Chaklāla Cantonment", "district", 4110, 2255, "high", "No aerodrome drawn in 1929"),
    ("Chaklāla Railway Station", "rail", 4318, 2220, "high", ""),
    ("Mechanical Transport Coy", "military", 4255, 2330, "high", ""),
    ("Detention Hospital", "hospital", 4185, 2377, "high", ""),
    ("Officers Hostel", "military", 4230, 2400, "high", ""),
    ("Buller Barracks", "military", 4165, 2452, "high", ""),
    ("M. E. S. Brickfield", "industry", 4055, 2580, "high", ""),
    ("M. T. Store Depot", "military", 3940, 2333, "high", ""),
    ("Heavy Repair Shop", "military", 3950, 2390, "high", ""),
    ("Dairy Farm", "other", 3795, 2635, "high", ""),
    ("Jhanda", "settlement", 3690, 2485, "high", ""),
    ("Dharmsāla", "religious", 4407, 2961, "medium", "Rest house for travellers/pilgrims"),
    ("Mills (Lei, below Topi)", "industry", 4300, 3000, "medium", "Several water-mills marked 'Mill' on the Lei and Kurang"),
    ("Lohi Bher R.F.", "forest", 4767, 2975, "medium", "Reserve forest"),
    ("Kurang R.", "water_river", 4833, 2928, "high", "Also printed near Sohan at 4627,560"),
    ("Soān River", "water_river", 4367, 3721, "high", ""),
    ("Lei N. (north branch)", "water_river", 3610, 580, "high", ""),
    ("Lerai R. (?)", "water_river", 2453, 3081, "uncertain", "South-western stream; label hard to read"),
    ("Jabbi Kas", "water_stream", 1940, 2988, "medium", "kas = ravine stream"),
    ("Tarātiwāla Kas", "water_stream", 1920, 3115, "medium", ""),
    ("Nariālāwāla Kas", "water_stream", 1607, 3668, "medium", ""),
    ("Gumren Kas", "water_stream", 5233, 1067, "medium", ""),
]:
    add(nm, cat, x, y, conf=c, notes=n)

# ------------------------------------------------------------------ traces ---
TRACES = {
    "lei_through_city": {
        "note": "Approximate centre-line of the Lei, north to south-east, read from tiles; +-40 px",
        "points": [[3250, 290], [3240, 380], [3270, 470], [3300, 560], [3320, 650], [3335, 700], [3300, 740],
                   [3220, 770], [3160, 800], [3145, 850], [3175, 900], [3180, 1000], [3170, 1100], [3140, 1150],
                   [3080, 1170], [3070, 1230], [3110, 1280], [3130, 1330], [3090, 1400], [3060, 1480],
                   [3070, 1560], [3080, 1640], [3090, 1720], [3105, 1820], [3075, 1880], [3047, 1970],
                   [3055, 2032], [3105, 2095], [3160, 2120], [3200, 2105], [3215, 2060], [3200, 2000],
                   [3230, 1965], [3290, 1960], [3330, 1995], [3360, 2060], [3420, 2110], [3470, 2140],
                   [3500, 2200], [3520, 2280], [3560, 2380], [3640, 2420], [3720, 2440], [3800, 2480],
                   [3880, 2560], [3920, 2640], [3990, 2720], [4060, 2790], [4110, 2860], [4170, 2900],
                   [4250, 2930], [4330, 2960], [4380, 3040], [4400, 3140], [4380, 3260], [4300, 3420],
                   [4290, 3560], [4330, 3680]],
    },
    "railway_main": {
        "note": "North Western Railway, NW (Margalla/Bokra side) to SE (Chaklala, Jhelum side). Read from tiles; about +-30 px through the city, +-120 px in the outer sheet",
        "points": [[672, 264], [1000, 800], [1103, 1300], [1250, 1420], [1533, 1403], [1871, 1247], [2087, 1250],
                   [2148, 1328], [2287, 1485], [2417, 1598], [2609, 1737], [2739, 1859], [2817, 1972], [2957, 2111],
                   [3130, 2163], [3300, 2220], [3600, 2285], [3800, 2290], [4100, 2275], [4318, 2220], [4550, 2200],
                   [4800, 2250], [5100, 2380], [5350, 2600], [5450, 2860]],
    },
    "tanch_road": {
        "note": "From the British Military Hospital west past Tanch to the kiln",
        "points": [[2990, 2790], [2900, 2793], [2820, 2792], [2760, 2784], [2700, 2779], [2640, 2780], [2610, 2785]],
    },
    "mall": {
        "note": "The Mall (Thandi Sarak), printed F.5 & G.5; approximate line from the Mall/Lalkurti area to Murree Road",
        "points": [[2960, 2420], [3060, 2470], [3150, 2520], [3250, 2540], [3350, 2560], [3450, 2600], [3540, 2620]],
    },
    "murree_road": {
        "note": "Murree Road (reference list G.4 & 5): from Saddar near Massey Gate north-east along the city's eastern edge, past the Parsi Cemetery, then NNE towards Murree. Approximate, +-60 px",
        "points": [[3300, 2330], [3380, 2270], [3460, 2180], [3510, 2080], [3540, 1950], [3550, 1800], [3555, 1650],
                   [3570, 1520], [3620, 1350], [3700, 1150], [3790, 950], [3880, 700], [3960, 450], [4020, 290]],
    },
    "city_cantonment_border": {
        "note": "Approximate. Cantonment boundary pillars (CB 101-113) are printed along the Lei from the Ratta ford round the Idgah loop to the Municipal Gardens, so the game treats that reach of the Lei as the line between City and Cantonment",
        "points": [[3050, 1970], [3055, 2040], [3090, 2090], [3150, 2110], [3185, 2095], [3215, 2030], [3255, 1995],
                   [3300, 1990], [3355, 2005], [3385, 2050], [3395, 2095], [3430, 2120], [3480, 2150]],
    },
}

REF_CANTT = {
    24: "Bank, Imperial (City Branch)", 25: "Messes, Officers', B. I. Connaught Barracks", 26: "Messes, R. A., Alexander Barracks",
    27: "Messes, Roberts Barracks", 28: "Railway (N.W.R.) Divisional Offices", 29: "Railway Institute",
    30: "Hotel, Metropole", 31: "Nursing Service, Lady Minto, H. Q.", 32: "Memorial, Lockhart", 33: "Messes, Ind. Cav., Palmer Lines",
    34: "Remount Offices", 35: "Cinema, Lansdowne", 36: "Cinema, Elphinstone", 37: "Messes, Inf., Lawrence Lines",
    38: "Messes, Inf., Edwardes Lines", 39: "Soldiers' Home, Sandes", 40: "School, European Station", 41: "School, Denny's High",
    42: "Hospital, Cantonment General", 43: "Hotel, Savoy", 44: "Hotel, Kashmir", 45: "Cantonment Office",
    46: "Club, I. A. S. C., W.O.'s & N.C.O.'s", 47: "P. W. D., Supdg. Eng.", 48: "Hotel, Grand", 49: "Bank, Lloyds",
    50: "Garrison Engineer, Rawalpindi", 51: "Masonic Hall", 52: "Barrack Master's Yard / Garrison Engineer, Chaklala and Jhelum",
    54: "Memorial, Queen Victoria", 55: "Messes, Victoria Barracks", 56: "Messes, R. A., Margalla Barracks",
    57: "Messes, R. A. M. C.", 58: "Civil Surgeon's Residence", 59: "Dy. Commr.'s Residence", 60: "Messes, I. A. S. C. H. Q.",
    61: "Church, St. Joseph's (R. C.)", 62: "Convent", 63: "Library, District Military / Police D. I. G. Office",
    64: "Hospital, St. Catherine's", 65: "Gymnasium, N. C.", 66: "Dispensary, Cantonment, Lalkurti Bazar",
    67: "Messes, Royal Signals", 68: "Police Supdt's Residence", 69: "Memorial, R. A. S. C.", 70: "Messes, I. A. S. C., Chaklala",
}


def slug(s):
    s = s.lower()
    s = re.sub(r"[āáà]", "a", s); s = re.sub(r"[īí]", "i", s); s = re.sub(r"[ūú]", "u", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def main():
    seen = {}
    items = []
    for name, cat, x, y, conf, src, notes, ref in E:
        base = slug(name)
        k = base
        i = 2
        while k in seen:
            k = f"{base}-{i}"; i += 1
        seen[k] = True
        it = {"id": k, "name": name, "category": cat, "x": x, "y": y,
              "fx": round(x / 5853, 5), "fy": round(y / 4048, 5),
              "confidence": conf, "source": src}
        if ref is not None:
            it["ref_no"] = ref
        if notes:
            it["notes"] = notes
        items.append(it)
    out = {
        "map": "Survey of India, Rawalpindi Guide Map, 1929 (survey season 1926-27), 3 inches to 1 mile (1:21,120)",
        "scan": {"file": "assets/map/scan-000.jpg", "width": 5853, "height": 4048,
                 "holder": "John R. Borchert Map Library, University of Minnesota (Ames Library of South Asia)"},
        "scale": {"px_per_mile": 430, "px_per_km": 267, "note": "Measured on the printed scale bar (0 to 3 miles = 68 to 1360 px)"},
        "graticule": {"note": "Approximate. Longitude minute ticks every ~417 px; latitude minute rows ~488 px. "
                              "73d02'E ~ x 2680, 73d03'E ~ x 3097, 73d04'E ~ x 3518; 33d40'N ~ y 282, 33d37'N ~ y 1746.",
                      "x_of_lon_minutes_past_73": "x = 2263 + 417 * m", "y_of_lat_minutes_past_33": "y = 282 + 488 * (40 - m)"},
        "coordinate_note": "x,y are full-map pixels of the label; fx,fy are fractions of width/height for resolution-independent use",
        "categories": sorted({i["category"] for i in items}),
        "count": len(items),
        "reference_list_cantonment": {str(k): v for k, v in REF_CANTT.items()},
        "traces": TRACES,
        "places": items,
    }
    p = os.path.join(ROOT, "research", "gazetteer.json")
    with open(p, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    by = {}
    for i in items:
        by[i["confidence"]] = by.get(i["confidence"], 0) + 1
    print(f"wrote {p}: {len(items)} places, confidence {by}")


if __name__ == "__main__":
    main()
