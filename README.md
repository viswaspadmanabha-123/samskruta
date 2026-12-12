# Prajñā (प्रज्ञा) — Sanskrit Study Companion & Maintenance Guide

## About This App & How to Use It

**Prajñā (प्रज्ञा)** is a structured Sanskrit study environment uniting graded grammar lessons, conversational dialogues, a thematic Word Bank (`शब्दकोशः`), spaced-repetition flashcards, grammatical reference tables & Chandas meter analysis, and an annotated literary & scriptural reader.

### Systematic Study Paths
- **Complete Beginners**: Start in **Learn** (Levels 01–10) to master Devanāgarī sounds, *vibhakti* declensions, verb *lakāras*, *sandhi*, *samāsa*, and everyday conversation. Add thematic packs from **Word Bank** directly into **Flashcards** for spaced-repetition recall, then begin reading *Hitopadeśa* and *Pañcatantra* in **Read Texts**.
- **Intermediate & Advanced Readers**: Open **Read Texts** directly (defaults to *Śānti Mantrāḥ* and mirrors the exact categorized Home library) to study verses with clickable *Padapāṭha* word breakdowns, *Anvaya* prose order, *Kāraka* syntax wheels, and traditional *Bhāṣya* notes—using **Grammar** (10-*lakāra* tables, *Chandas* meter scansion, and drills) and **Word Bank** as live companions.

### Important Note & Study Disclaimer
> **Prajñā is a self-study and reference aid—it is not a substitute for formal schooling, learning directly from a qualified Sanskrit teacher (Ācārya / Guru), or studying traditional Sanskrit books and critical editions.**
>
> Proper oral pronunciation, Vedic *svara* intonation (preserved through living *guru-śiṣya* recitation), nuanced *vyākaraṇa* reasoning, and deep *śāstric* commentary require direct guidance from a teacher and authoritative printed books. Please treat digital glosses and automated verse analyses as supportive study scaffolding rather than final authority.

### Attributions & Traditional Foundations
- **Vedic & Liturgical Texts**: Traditional *Śākhā* recensions of the Ṛgveda, Śukla & Kṛṣṇa Yajurveda (*Taittirīya Saṃhitā* & *Āraṇyaka*), Sāmaveda, Atharvaveda, Principal Upaniṣads, and Smārta/Purāṇokta *Ṣoḍaśopacāra Pūjāvidhi* traditions.
- **Classical Literature & Itihāsa**: Vyāsa (*Mahābhārata*, *Bhagavad Gītā*, *Viṣṇu Sahasranāma*), Vālmīki (*Rāmāyaṇa*), Viṣṇuśarman (*Pañcatantra*), Nārāyaṇa (*Hitopadeśa*), Kālidāsa (*Meghadūtam*, *Ṛtusaṃhāra*, *Kumārasambhavam*, *Abhijñānaśākuntalam*), Bhāsa (*Karṇabhāram*, *Ūrubhaṅgam*), and Gauḍapāda (*Māṇḍūkya Kārikā*).
- **Grammar, Prosody & Commentarial Traditions**: Pāṇini's *Aṣṭādhyāyī* (*Śikṣā* and *Vyākaraṇa* paradigm conventions), Piṅgala's *Chandasśāstra* (*laghu–guru* and *gaṇa* scansion rules), and Vedāntic commentarial traditions of Ādi Śaṅkarācārya, Rāmānujācārya, and Madhvācārya, alongside community digital Sanskrit editions.

### Feedback, Content Corrections & Suggestions (Placeholder)
If you notice a *sandhi* or *svara* typo, translation discrepancy, grammatical error, or have a complaint or feature suggestion:
- **In-App**: Use the **Feedback, Content Corrections & Suggestions** box at the bottom of the **Home** page to save a local note or copy a formatted report.
- **Repository / Maintainer Placeholder**: `[Add your GitHub Issues URL, maintainer email, or feedback form link here when ready to collect external submissions.]`

---

## Maintenance, Content & Publishing Guide

This section explains how every module of the app works, which files to edit, which helper scripts to run, and how changes publish via GitHub and Render.

---

## Project Architecture at a Glance

```text
public/data/
  corpus/
    catalog.json                 # Master index of all texts (shown on Home & Read Texts)
    <text_id>.json               # Individual text + verses (lazy-loaded on selection)
  learning/
    curriculum-index.json        # Level 01–10 metadata, lesson/exercise counts & reading recs
    levels/level-01.json..10.json# Lessons, exercises & starter vocabulary per level
    all-exercises.json           # Combined exercise bank used in Grammar Drills
    grammar-bundle.json          # Noun/Verb tables (all 10 lakāras), Vyākaraṇa reference & Kṛdanta
    communication-pack.json      # Conversational Sanskrit dialogues & letters
    vocabulary-bank.json         # Word Bank (शब्दकोशः): everyday themes + all distinct lesson words
scripts/
  import_sanskrit_text.py        # Convert .txt -> corpus/<id>.json & update catalog.json
  translate_corpus_text.py       # Batch-translate verses (and Anvaya) via Gemini API
  sync_curriculum_totals.py      # Sync all-exercises.json & curriculum-index.json counts
src/
  App.tsx                        # Top navigation shell, theme toggle, Display preferences
  index.css                      # Tailwind theme, colors, fonts & Devanāgarī typography
  types/sanskrit.ts              # ScriptureText, VerseEntry & category types
  types/learning.ts              # Curriculum, grammar, dialogue & Word Bank types
  data/corpusOrder.ts            # Home & Read Texts category ordering (simplest -> advanced)
  data/exercises.ts              # Built-in scripture grammar drills & seed flashcards
  components/HomeLanding.tsx     # Home page layout & categorized directory
  components/ScriptureReader.tsx # Read Texts UI, Word Inspector, Commentaries & Kāraka wheel
  components/GrammarExercises.tsx# Grammar Reference Tables, Chandas Studio & Drills UI
  components/ChandasStudio.tsx   # Interactive Laghu-Guru & Gaṇa meter analyzer (Chandas)
  components/LearningPath.tsx    # Learn levels, Conversational Sanskrit & lesson viewer
  components/LessonBlockRenderer.tsx # Renders structured lesson content blocks
  components/WordBank.tsx        # Word Bank (शब्दकोशः), Word Explorer & Flashcards pack export
  components/FlashcardsDeck.tsx  # SM-2 spaced repetition flashcards UI
```

---

## 1. Trigger a Translation for Select Texts

### Option A — Single-Verse Translation Inside the App
1. Open **Read Texts** → click **`+ Custom / Analyze`** (or open Display menu → *Add Custom Verse*).
2. Paste a Sanskrit verse and click Analyze. It calls `POST /api/analyze-verse` in `server.ts` (requires `GEMINI_API_KEY` set in Render / `.env`) to generate IAST, Padapāṭha, Anvaya, meter, English translation, and word-by-word meanings.

### Option B — Batch-Translate Select Corpus Texts (`scripts/translate_corpus_text.py`)
Use this when an imported text (such as *Hitopadeśa*, *Pañcatantram*, or *Meghadūtam*) has blank `translation` or `anvaya` fields. Progress saves after every batch so large texts can be resumed safely.

```bash
export GEMINI_API_KEY="your-gemini-api-key"

# Translate verses 1–25 of Meghadūtam (with Anvaya + word glosses)
python3 scripts/translate_corpus_text.py \
  --id meghadutam \
  --start 1 \
  --limit 25 \
  --with-anvaya

# Continue remaining untranslated verses in Hitopadeśa (skips already translated ones)
python3 scripts/translate_corpus_text.py \
  --id hitopadesha \
  --batch-size 10
```

Then commit and push the updated `public/data/corpus/<id>.json` file to GitHub.

---

## 2. Adding More Texts (All Files Changed & How to Update Them)

### Required Files (handled automatically by script)
1. **`public/data/corpus/<text_id>.json`** — Full verse data for the text.
2. **`public/data/corpus/catalog.json`** — Summary metadata entry (**required** for the text to appear on Home and in the Reader).

Run **`scripts/import_sanskrit_text.py`** from the repo root:

```bash
python3 scripts/import_sanskrit_text.py path/to/text.txt \
  --id rtusamharam \
  --title "Ṛtusaṃhāram" \
  --sanskrit-title "ऋतुसंहारम्" \
  --category "Kāvya & Drama" \
  --tradition "Kālidāsa · Khaṇḍakāvya" \
  --subtitle "6 Cantos (Six Seasons)" \
  --description "Lyrical Sanskrit poem depicting nature and human emotion across India's six seasons."
```

**Input `.txt` conventions:**
- Separate passages with a blank line (or end verses with `॥ १ ॥` / `|| 1 ||`).
- Optional chapter headers: `## 1. Grīṣmavarṇanam` on its own line.
- Optional Śānti Pāṭha at the top: `@@SHANTI: ...`
- Optional English translation below a verse: put a line with `---` between the Sanskrit and English text.

### Optional Files (for ordering, new categories, or Learn recommendations)
- **`src/data/corpusOrder.ts`**: Add `<text_id>` to `textOrder` inside its category group so it appears in a specific beginner-to-advanced spot instead of alphabetically at the end of that category.
- **If creating a brand-new category** (beyond existing ones):
  1. Add the category string to `ScriptureText['category']` in `src/types/sanskrit.ts`.
  2. Add a group object in `ORDERED_CATEGORY_GROUPS` in `src/data/corpusOrder.ts` (automatically updates both **Home** and the **Read Texts** Library Drawer).
  3. Add the string to `ALLOWED_CATEGORIES` in `scripts/import_sanskrit_text.py`.
- **`public/data/learning/curriculum-index.json`**: Optionally add `<text_id>` to `recommendedTextIds` for any level (`level-01` .. `level-10`).

---

## 3. Adding More to the Grammar Section

The **Grammar** tab has three modes (`GrammarExercises.tsx`): **Reference Tables** (default), **Chandas (Meter)** (`ChandasStudio.tsx`), and **Practice Drills**.

- **Add Noun Declensions (`Śabdarūpa`), Verb Conjugations (`Dhāturūpa`), or Root Derivatives (`धातुः कृदन्तं च`)**:
  - Edit **`public/data/learning/grammar-bundle.json`**:
    - `paradigms.nouns`: append a new noun object (`id`, `label`, `stem`, `gender`, `pattern`, `forms` as 8 rows of `[vibhakti, singular, dual, plural]`).
    - `paradigms.verbs`: append a verb root (`id`, `label`, `dhatu`, `meaning`, `class`, `pada`, `lakara`, `forms`, `forms_by_lakara` for all 10 classical lakāras — `लट्`, `लिट्`, `लुट्`, `लृट्`, `लोट्`, `लङ्`, `विधिलिङ्`, `आशीर्लिङ्`, `लुङ्`, `लृङ्` — plus optional `formation_notes`).
    - `stage10.roots`: append new root-to-kṛdanta rows (`kta`, `ktva`, `tumun`, `satṛ`).
    - `reference`: edit `vibhaktis`, `word_types`, or `genders` to update **Sanskrit Grammar Reference · व्याकरणसहायिका**.
- **Add Grammar Drills**:
  - **Level-aligned drills**: add questions to `exercises` in `public/data/learning/levels/level-01.json` .. `level-10.json`, then run:
    ```bash
    python3 scripts/sync_curriculum_totals.py
    ```
  - **Scripture-based drills**: add entries to `INITIAL_GRAMMAR_QUESTIONS` in `src/data/exercises.ts`.
- **Change Grammar UI or Filter Logic**:
  - Edit `src/components/GrammarExercises.tsx` and types in `src/types/learning.ts`.

---

## 4. Adding / Changing the Learn Section

- **Edit or Add Lessons, Exercises, and Vocabulary in Levels 01–10**:
  - Edit **`public/data/learning/levels/level-01.json`** through **`level-10.json`**.
  - Supported `blocks` types (rendered by `src/components/LessonBlockRenderer.tsx`): `heading`, `paragraph`, `callout`, `example`, `formula`, `grid`, `compare`, `list`, `table`, `reveal`, `link`, `blockquote`.
  - After editing any level's `lessons` or `exercises`, always run:
    ```bash
    python3 scripts/sync_curriculum_totals.py
    ```
    This updates `lessonCount`, `exerciseCount`, `totalLessons`, and `totalExercises` in `public/data/learning/curriculum-index.json` and rebuilds `public/data/learning/all-exercises.json`.
- **Edit Level Titles, Descriptions & Reading Suggestions**:
  - Edit **`public/data/learning/curriculum-index.json`**.
- **Add / Edit Conversational Sanskrit (Dialogues & Letters)**:
  - Edit **`public/data/learning/communication-pack.json`** (`dialogues` array and `letters` array).
- **Change Learn UI Behavior**:
  - Edit `src/components/LearningPath.tsx` and `src/components/LessonBlockRenderer.tsx`.

---

## 5. Adding / Changing the Read Texts Section

- **Main Reader UI (`src/components/ScriptureReader.tsx`)**:
  - Defaults to `shanti-mantras` (*Śānti Mantrāḥ*) in `src/App.tsx`.
  - Library drawer dynamically mirrors `ORDERED_CATEGORY_GROUPS` and `groupCorpusTexts` so **Read Texts** always matches the **Home** directory.
  - Focus View vs. List View (`LIST_PAGE_SIZE = 15`), Chapter picker, and Verse search.
  - Verse Card sections: Devanāgarī / IAST, Padaccheda clickable tokens, Anvaya, English Translation, Traditional Commentaries (`shankara`, `ramanuja`, `madhva`), and Kāraka Syntax Wheel (`wheels`).
- **Sorting & Category Groupings (`src/data/corpusOrder.ts`)**:
  - Controls both Home section order and Read Texts library picker order.
- **Data Fetching & Caching (`src/data/corpusLoader.ts`)**:
  - Loads `/data/corpus/catalog.json` on startup and lazy-fetches `/data/corpus/<id>.json` when selected.
- **Display Preferences & Bookmarks (`src/App.tsx`)**:
  - Controls font scale (`fontScaleRem`), script mode (`both | devanagari | iast`), Padaccheda/Anvaya/Bhāṣya/Vedic accent toggles, bookmarks, and custom verses stored in `localStorage`.

---

## 6. Adding More Words & Packs to Word Bank (`शब्दकोशः`)

The **Word Bank** tab (`src/components/WordBank.tsx`) reads directly from **`public/data/learning/vocabulary-bank.json`**. You do not need to edit any TypeScript or React code to add new words or new thematic packs.

### Option A — Add Words to an Existing Pack
Open `public/data/learning/vocabulary-bank.json`, locate the target pack under `"packs"` (for example `"id": "fruits"`, `"id": "vegetables"`, `"id": "household"`, `"id": "trees_plants"`, `"id": "animals_birds"`, `"id": "colors"`, or `"id": "family_daily"`), and append a new object to its `"words"` array:

```json
{
  "id": "wb-fruits-13",
  "word": "दाडिमम्",
  "iast": "dāḍimam",
  "rootOrStem": "दाडिम",
  "padavibhaga": "सुबन्त (Nominal)",
  "genderOrClass": "नपुंसकलिङ्गम्",
  "analysis": "दाडिम + सु (नपुं. प्र.एक.)",
  "meaning": "pomegranate",
  "morphology": "दाडिम + सु (नपुं. प्र.एक.)",
  "relatedForms": ["दाडिमस्य", "दाडिमानि"],
  "example": {
    "sa": "रक्तं दाडिमं स्वादकरम् अस्ति।",
    "iast": "raktaṃ dāḍimaṃ svādakaram asti|",
    "en": "The red pomegranate is delicious."
  },
  "source": "Everyday Sanskrit · Fruits"
}
```

### Field Reference
- **Required fields**: `id`, `word`, `iast`, `rootOrStem`, `padavibhaga`, `genderOrClass`, `analysis`, `meaning`, `source`.
- **Optional fields** (shown in the **Word Explorer · शब्द-विमर्श** panel when clicked): `morphology`, `relatedForms` (array of related inflected forms), and `example` (`{ sa, iast, en }`).

### Option B — Create a New Thematic Pack
Append a new pack object inside `"packs"` in `public/data/learning/vocabulary-bank.json`:

```json
{
  "id": "spices_herbs",
  "title": "Spices & Kitchen Herbs",
  "sanskritTitle": "मसालाः औषधयश्च",
  "group": "everyday",
  "description": "Common Indian kitchen spices, aromatics, and medicinal herbs.",
  "words": [
    {
      "id": "wb-spices-1",
      "word": "हरिद्रा",
      "iast": "haridrā",
      "rootOrStem": "हरिद्रा",
      "padavibhaga": "सुबन्त (Nominal)",
      "genderOrClass": "स्त्रीलिङ्गम्",
      "analysis": "हरिद्रा + सु (स्त्री. प्र.एक.)",
      "meaning": "turmeric",
      "morphology": "हरिद्रा + सु",
      "relatedForms": ["हरिद्राम्", "हरिद्रया"],
      "example": {
        "sa": "हरिद्रा आरोग्याय हिता भवति।",
        "iast": "haridrā ārogyāya hitā bhavati|",
        "en": "Turmeric is beneficial for health."
      },
      "source": "Everyday Sanskrit · Spices & Herbs"
    }
  ]
}
```

- Set `"group": "everyday"` to appear under **Everyday Themes**, or `"group": "lessons"` to appear under **All Lesson Words**.
- Optionally update `"totalEntries"` and `"distinctWords"` at the top of `vocabulary-bank.json` (the UI also computes live pack counts directly from `"words"`).
- After editing `public/data/learning/vocabulary-bank.json`, commit and push to GitHub—the new words and `+ Add Pack to Flashcards` support will work automatically.

---

## 7. Changing the Look and Feel of the Whole Web Page

- **Color Palette, Surfaces & Typography (`src/index.css` & `index.html`)**:
  - Edit `index.html` to swap Google Fonts (`Cormorant Garamond`, `Lora`, `Plus Jakarta Sans`, `Tiro Devanagari Sanskrit`, `Noto Serif Devanagari`) or page `<title>` / meta tags.
  - Edit `src/index.css` to update `@theme` font stacks, light-mode background (`#F6F4EF`), dark-mode background (`#0E0F12`), or Devanāgarī line/letter styling.
  - Accent colors across components currently use `#1E3A8A` / `#6B96FF` (indigo) and warm stone borders (`#E6E1D6`); updating those hex classes across `src/App.tsx` and `src/components/*.tsx` updates the global accent theme.
- **Top Header & Navigation Shell (`src/App.tsx`)**:
  - Edit tab names, top bar layout, Display menu options, and light/dark defaults (`DEFAULT_DISPLAY_PREFS`).
- **Home Page Hero, Quick Stats & Cards (`src/components/HomeLanding.tsx`)**:
  - Edit the hero gradient banner, copy, summary stat tiles, feature cards, and book card design.

---

## Helper Scripts Summary

| Script | When you need it |
|---|---|
| `scripts/import_sanskrit_text.py` | Converting any raw Sanskrit `.txt` file into `public/data/corpus/<id>.json` + registering in `catalog.json`. |
| `scripts/translate_corpus_text.py` | Batch-translating blank verses (and optionally generating Anvaya + word glosses) via `GEMINI_API_KEY`. |
| `scripts/sync_curriculum_totals.py` | Syncing `curriculum-index.json` counts and `all-exercises.json` after editing `levels/level-XX.json`. |

---

## Publishing Changes via GitHub

1. Before committing, verify locally (if Node/npm is installed):
   ```bash
   npm run lint
   npm run build
   ```
2. Commit and push modified files to GitHub:
   ```bash
   git add .
   git commit -m "Update Sanskrit corpus / UI"
   git push
   ```
3. `render.yaml` runs `npm install --include=dev && npm run build` and serves `dist/` via `npm start`, so every push to your connected branch rebuilds and publishes automatically.
