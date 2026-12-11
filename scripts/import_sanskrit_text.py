#!/usr/bin/env python3
"""
Convert a plain-text Sanskrit file into Prajna's exact corpus JSON format,
register it in public/data/corpus/catalog.json, and optionally place it in
src/data/corpusOrder.ts so it publishes cleanly when pushed to GitHub.

Input text conventions (UTF-8 .txt):
  - Separate verses / passages with a blank line (or auto-split on ॥ <num> ॥).
  - Optional chapter headers on their own line:
      ## Chapter Name
  - Optional Śānti Pāṭha at the very top:
      @@SHANTI: ॐ सह नाववतु ...
  - Optional English translation per block separated by a line containing only ---:
      अग्निमीळे पुरोहितम् ... ॥ १ ॥
      ---
      I laud Agni, the chosen priest ...
"""

import argparse
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CORPUS_DIR = ROOT / "public" / "data" / "corpus"
CATALOG_PATH = CORPUS_DIR / "catalog.json"

ALLOWED_CATEGORIES = [
    "Fables & Stories / Niti Shastra",
    "Classical Prose & Kathā",
    "Kāvya & Drama",
    "Itihāsa / Gītā",
    "Stotra",
    "Advaita",
    "Upaniṣad",
    "Veda (Yajurveda)",
]

# Devanagari -> IAST tables
CONSONANTS = {
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ṅ",
    "च": "c", "छ": "ch", "ज": "j", "झ": "jh", "ञ": "ñ",
    "ट": "ṭ", "ठ": "ṭh", "ड": "ḍ", "ढ": "ḍh", "ण": "ṇ",
    "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
    "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
    "य": "y", "र": "r", "ल": "l", "ळ": "ḷ", "व": "v",
    "श": "ś", "ष": "ṣ", "स": "s", "ह": "h",
}
NUKTA_MAP = {
    "क": "q", "ख": "k͟h", "ग": "ġ", "ज": "z",
    "ड": "ṛ", "ढ": "ṛh", "फ": "f", "य": "ẏ",
}
INDEP_VOWELS = {
    "अ": "a", "आ": "ā", "इ": "i", "ई": "ī", "उ": "u", "ऊ": "ū",
    "ऋ": "ṛ", "ॠ": "ṝ", "ऌ": "ḷ", "ॡ": "ḹ",
    "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
}
MATRAS = {
    "ा": "ā", "ि": "i", "ी": "ī", "ु": "u", "ू": "ū",
    "ृ": "ṛ", "ॄ": "ṝ", "ॢ": "ḷ", "ॣ": "ḹ",
    "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
}
MISC = {"ं": "ṃ", "ः": "ḥ", "ँ": "m̐", "ऽ": "'", "।": "|", "॥": "||", "ॐ": "oṃ"}
DEV_DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")
VEDIC_MARKS = "\u0951\u0952\u1cda"  # udātta ॑, anudātta ॒, double svarita ᳚


def normalize_sanskrit_unicode(text: str) -> str:
    """Fix Vedic svara ordering so OpenType Devanagari renders without dotted circles."""
    text = unicodedata.normalize("NFC", text)
    # Place Vedic tone marks AFTER visarga/anusvāra/candrabindu (ः, ं, ँ)
    text = re.sub(rf"([{VEDIC_MARKS}]+)([ःंँ])", r"\2\1", text)
    # Remove tone marks directly attached after virāma (्) on dead codas
    text = re.sub(rf"्([{VEDIC_MARKS}]+)", "्", text)
    return text.strip()


def devanagari_to_iast(text: str) -> str:
    out: list[str] = []
    i, n = 0, len(text)
    while i < n:
        ch = text[i]
        if ch in VEDIC_MARKS or ch == "\u200d" or ch == "\u200c":
            i += 1
            continue
        if ch in CONSONANTS:
            base = CONSONANTS[ch]
            if i + 1 < n and text[i + 1] == "़":
                base = NUKTA_MAP.get(ch, base)
                i += 1
            nxt = text[i + 1] if i + 1 < n else ""
            if nxt == "्":
                out.append(base)
                i += 2
            elif nxt in MATRAS:
                out.append(base + MATRAS[nxt])
                i += 2
            else:
                out.append(base + "a")
                i += 1
        elif ch in INDEP_VOWELS:
            out.append(INDEP_VOWELS[ch])
            i += 1
        elif ch in MISC:
            out.append(MISC[ch])
            i += 1
        else:
            out.append(ch.translate(DEV_DIGITS))
            i += 1
    return "".join(out)


def split_blocks(raw: str) -> list[str]:
    """Split on blank lines; if a block has multiple ॥ N ॥ verses, split those too."""
    chunks = [b.strip() for b in re.split(r"\n\s*\n", raw) if b.strip()]
    result: list[str] = []
    verse_end_re = re.compile(
        r"((?:॥|\|\|)\s*[०-९0-9]+(?:[.\-][०-९0-9]+)?\s*(?:॥|\|\|))\s*\n+"
    )
    for chunk in chunks:
        if chunk.startswith("## ") or chunk.startswith("@@SHANTI:") or "\n---\n" in chunk:
            result.append(chunk)
            continue
        sub = verse_end_re.split(chunk)
        if len(sub) > 1:
            for j in range(0, len(sub) - 1, 2):
                combined = (sub[j] + sub[j + 1]).strip()
                if combined:
                    result.append(combined)
            if sub[-1].strip():
                result.append(sub[-1].strip())
        else:
            result.append(chunk)
    return result


def build_json(
    input_file: Path,
    text_id: str,
    title: str,
    sanskrit_title: str,
    category: str,
    tradition: str,
    sub_title: str,
    description: str,
    has_vedic_accents: bool,
) -> None:
    if category not in ALLOWED_CATEGORIES:
        raise ValueError(f"category must be one of: {ALLOWED_CATEGORIES}")
    if not re.fullmatch(r"[a-z0-9_]+", text_id):
        raise ValueError("text_id must contain only lowercase letters, numbers, and underscores.")

    raw = normalize_sanskrit_unicode(input_file.read_text(encoding="utf-8"))
    shanti = None
    chapters: list[str] = []
    verses: list[dict] = []
    current_chapter = "1"
    verse_idx = 0

    for block in split_blocks(raw):
        if block.startswith("@@SHANTI:"):
            shanti = block[len("@@SHANTI:"):].strip()
            continue
        if block.startswith("## "):
            current_chapter = block[3:].strip()
            if current_chapter not in chapters:
                chapters.append(current_chapter)
            continue

        if current_chapter not in chapters:
            chapters.append(current_chapter)

        if "\n---\n" in block:
            dev_part, trans_part = block.split("\n---\n", 1)
            dev_part = dev_part.strip()
            trans_part = trans_part.strip()
        else:
            dev_part = block.strip()
            trans_part = ""

        verse_idx += 1
        tokens = re.findall(r"[\u0900-\u097F\u1CD0-\u1CFF]+", dev_part)
        words = [
            {
                "word": w,
                "iast": devanagari_to_iast(w),
                "rootOrStem": "",
                "grammarTag": "Padapāṭha Token",
                "meaning": "",
            }
            for w in tokens
            if not re.fullmatch(r"[०-९]+", w)
        ]

        verses.append(
            {
                "id": f"{text_id}-{verse_idx}",
                "ref": f"{title} · {current_chapter}.{verse_idx}",
                "shortRef": f"{current_chapter}.{verse_idx}" if len(chapters) > 1 else str(verse_idx),
                "chapter": current_chapter,
                "sectionTitle": f"{current_chapter} · Passage {verse_idx}",
                "devanagari": dev_part,
                "iast": devanagari_to_iast(dev_part),
                "padaccheda": " । ".join(w["word"] for w in words) + " ॥" if words else "",
                "anvaya": "",
                "translation": trans_part,
                "words": words,
            }
        )

    metadata: dict = {
        "id": text_id,
        "title": title,
        "sanskritTitle": sanskrit_title,
        "category": category,
        "vedaTradition": tradition,
        "subTitle": sub_title or f"{len(verses)} verses",
        "description": description,
        "hasVedicAccents": has_vedic_accents,
        "verseCount": len(verses),
        "chapters": chapters,
    }
    if shanti:
        metadata["shanti"] = shanti

    CORPUS_DIR.mkdir(parents=True, exist_ok=True)
    text_path = CORPUS_DIR / f"{text_id}.json"
    text_path.write_text(
        json.dumps({**metadata, "verses": verses}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    catalog = [entry for entry in catalog if entry.get("id") != text_id]
    catalog.append(metadata)
    CATALOG_PATH.write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"Generated {text_path.relative_to(ROOT)} ({len(verses)} verses)")
    print(f"Updated   {CATALOG_PATH.relative_to(ROOT)} (total texts: {len(catalog)})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Convert Sanskrit text into Prajna JSON corpus format.")
    parser.add_argument("input_txt", type=Path, help="Path to UTF-8 Sanskrit .txt file")
    parser.add_argument("--id", required=True, help="Unique text ID (e.g. nitishatakam)")
    parser.add_argument("--title", required=True, help="Display title (e.g. Nītiśatakam)")
    parser.add_argument("--sanskrit-title", required=True, help="Devanagari title (e.g. नीतिशतकम्)")
    parser.add_argument("--category", default="Fables & Stories / Niti Shastra", choices=ALLOWED_CATEGORIES)
    parser.add_argument("--tradition", default="Classical Sanskrit", help="Author / Veda / Tradition label")
    parser.add_argument("--subtitle", default="", help="Optional subtitle")
    parser.add_argument("--description", default="", help="Short description shown on Home")
    parser.add_argument("--vedic", action="store_true", help="Enable Vedic svara accent toggle")
    args = parser.parse_args()

    build_json(
        input_file=args.input_txt,
        text_id=args.id,
        title=args.title,
        sanskrit_title=args.sanskrit_title,
        category=args.category,
        tradition=args.tradition,
        sub_title=args.subtitle,
        description=args.description,
        has_vedic_accents=args.vedic,
    )
