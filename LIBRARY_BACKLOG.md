# Prajñā Library Backlog & Milestones

**Checkpoint Date:** 2026-12-10

---

## Milestone 1 — Baseline Complete (Checkpoint)

- **Core Library (21 Texts):**
  - **Upaniṣads (13):** Aitareya, Kauṣītaki, Īśā, Bṛhadāraṇyaka, Taittirīya, Kaṭha, Śvetāśvatara, Maitrāyaṇī, Chāndogya, Kena, Muṇḍaka, Māṇḍūkya, Praśna
  - **Gītā & Advaita (3):** Bhagavad Gītā (701 verses), Aṣṭāvakra Gītā (298 verses), Gauḍapāda's Māṇḍūkya Kārikā (215 kārikās)
  - **Veda & Stotra (3):** Śrī Rudram Namakam, Śrī Rudram Chamakam, Śrī Viṣṇu Sahasranāma
  - **Stories & Fables (2):**
    - **Pañcatantra** (*Viṣṇuśarman*) — **Complete** (1,301 passages across Kathāmukham + 5 Tantras)
    - **Hitopadeśa** (*Nārāyaṇapaṇḍita*) — **Partial** (12 passages; queued for full-text upgrade in Milestone 2)
- **Learn & Grammar Consolidation:**
  - Merged `Śikṣā` (Level 1), `Sentence Lab` (Levels 2–3), and `Bridge` (Levels 2–7, 10) into their respective Course levels.
  - Updated level reading recommendations so beginners start with *Pañcatantra* / *Hitopadeśa* and Upaniṣads are reserved for advanced levels (Levels 8–10).
  - Hardened Level 1–10 and Corpus JSON loaders against transient HTML responses + added Retry recovery.
  - Simplified Grammar drill filters down to a single unified Topic + Level bar.

---

## Requested Texts Inventory (30 Texts Reviewed)

- **Already Complete (2):** Śrīmad Bhagavad Gītā, Pañcatantram
- **Partial — Needs Full Text (1):** Hitopadeśaḥ
- **New Additions Queued (27):** Grouped into Milestones 2–5 below based on text length and chunking strategy.

---

## Milestone 2 — Khaṇḍakāvyas & Complete Fables / Prose (5 Texts · High Priority)

Compact and medium-length works ideal for complete, single-file inclusion in the Reader:

| # | Sanskrit Title | Transliteration | Author | Genre | Status |
|---|---|---|---|---|---|
| 1 | मेघदूतम् | Meghadūtam | Kālidāsa | Dūtakāvya | Backlog |
| 2 | ऋतुसंहारम् | Ṛtusaṃhāram | Kālidāsa | Khaṇḍakāvya | Backlog |
| 3 | हंसदूतम् | Haṃsadūtam | Rūpagosvāmī | Dūtakāvya | Backlog |
| 4 | हितोपदेशः | Hitopadeśaḥ (Full Text) | Nārāyaṇapaṇḍita | Nīti / Fables | Backlog (Partial -> Complete) |
| 5 | कादम्बरीसंग्रहः | Kādambarīsaṅgrahaḥ | Kṛṣṇamācārya | Condensed Prose | Backlog |

---

## Milestone 3 — Classical Drama / Nāṭaka Collection (9 Texts)

Complete plays from Bhāsa, Kālidāsa, Bhavabhūti, and Śūdraka (structured by Act / *Aṅka*):

| # | Sanskrit Title | Transliteration | Author | Genre | Status |
|---|---|---|---|---|---|
| 6 | ऊरुभङ्गम् | Ūrubhaṅgam | Bhāsa | One-Act Play | Backlog |
| 7 | मध्यमव्यायोगः | Madhyamavyāyogaḥ | Bhāsa | One-Act Play | Backlog |
| 8 | पञ्चरात्रम् | Pañcarātram | Bhāsa | Three-Act Play | Backlog |
| 9 | स्वप्नवासवदत्तम् | Svapnavāsavadattam | Bhāsa | Six-Act Play | Backlog |
| 10 | प्रतिज्ञायौगन्धरायणम् | Pratijñāyaugandharāyaṇam | Bhāsa | Four-Act Play | Backlog |
| 11 | प्रतिमानाटकम् | Pratimānāṭakam | Bhāsa | Seven-Act Play | Backlog |
| 12 | अभिज्ञानशाकुन्तलम् | Abhijñānaśākuntalam | Kālidāsa | Seven-Act Nāṭaka | Backlog |
| 13 | उत्तररामचरितम् | Uttararāmacaritam | Bhavabhūti | Seven-Act Nāṭaka | Backlog |
| 14 | मृच्छकटिकम् | Mṛcchakaṭikam | Śūdraka | Ten-Act Prakaraṇa | Backlog |

---

## Milestone 4 — Mahākāvyas & Campūs (10 Texts · Sarga-by-Sarga Loading)

Multi-canto classical poems (~1,000–3,500+ verses each), best added canto-by-canto or from verified source files:

| # | Sanskrit Title | Transliteration | Author | Genre | Status |
|---|---|---|---|---|---|
| 15 | कुमारसम्भवम् | Kumārasambhavam | Kālidāsa | Mahākāvya | Backlog |
| 16 | रघुवंशम् | Raghuvaṃśam | Kālidāsa | Mahākāvya | Backlog |
| 17 | किरातार्जुनीयम् | Kirātārjunīyam | Bhāravi | Mahākāvya | Backlog |
| 18 | शिशुपालवधम् | Śiśupālavadham | Māgha | Mahākāvya | Backlog |
| 19 | भट्टिकाव्यम् | Bhaṭṭikāvyam | Bhaṭṭi | Grammar Mahākāvya | Backlog |
| 20 | नैषधीयचरितम् | Naiṣadhīyacaritam | Śrīharṣa | Mahākāvya | Backlog |
| 21 | सुभद्राहरणम् | Subhadrāharaṇam | Brahmadattanārāyaṇa | Grammar Mahākāvya | Backlog |
| 22 | श्रीमच्छंकरदिग्विजयः | Śrīmacchaṅkaradigvijayaḥ | Vidyāraṇyasvāmī | Philosophical Chronicle | Backlog |
| 23 | चम्पूरामायणम् | Campūrāmāyaṇam | Bhoja | Campū Kāvya | Backlog |
| 24 | नीलकण्ठविजयचम्पूः | Nīlakaṇṭhavijayacampūḥ | Nīlakaṇṭhadīkṣita | Campū Kāvya | Backlog |

---

## Milestone 5 — Major Epics & Compendiums (4 Texts · Chapter-Lazy / Curated Selections)

Monumental multi-volume works (20,000–100,000+ verses) requiring per-chapter lazy loading or curated key selections rather than single-file bundles:

| # | Sanskrit Title | Transliteration | Author | Approximate Scale | Status |
|---|---|---|---|---|---|
| 25 | रामायणम् | Vālmīki Rāmāyaṇam | Vālmīki | ~24,000 verses (7 Kāṇḍas) | Backlog |
| 26 | कथासरित्सागरः | Kathāsaritsāgaraḥ | Somadeva | ~21,000 verses (18 Lambakas) | Backlog |
| 27 | योगवासिष्ठम् | Yogavāsiṣṭham | Vālmīki | ~29,000 verses (6 Prakaraṇas) | Backlog |
| 28 | महाभारतम् | Mahābhāratam | Vedavyāsa | ~100,000 verses (18 Parvas) | Backlog |
