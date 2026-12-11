#!/usr/bin/env python3
"""
Batch-translate verses (and optionally generate Anvaya + word meanings) for a
selected text in public/data/corpus/<text_id>.json using the Gemini API.

Saves progress after every batch, so large texts (Hitopadeśa, Pañcatantra,
Meghadūtam, etc.) can be paused and resumed safely.

Requirements:
  - Python 3.9+ (uses only standard library)
  - Environment variable: export GEMINI_API_KEY="your-api-key"

Examples:
  # Translate the first 20 untranslated verses of Meghadūtam
  python3 scripts/translate_corpus_text.py --id meghadutam --start 1 --limit 20

  # Translate verses 1..50 of Hitopadeśa including prose Anvaya
  python3 scripts/translate_corpus_text.py --id hitopadesha --start 1 --limit 50 --with-anvaya

  # Translate all remaining untranslated verses of a text
  python3 scripts/translate_corpus_text.py --id meghadutam
"""

import argparse
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CORPUS_DIR = ROOT / "public" / "data" / "corpus"


def call_gemini(api_key: str, model: str, prompt: str) -> list[dict]:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model}:generateContent?key={api_key}"
    )
    payload = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
    parsed = json.loads(text)
    if isinstance(parsed, dict) and "items" in parsed:
        return parsed["items"]
    if isinstance(parsed, list):
        return parsed
    raise ValueError(f"Unexpected JSON shape from Gemini: {text[:200]}")


def translate_text(
    text_id: str,
    start: int,
    limit: int,
    batch_size: int,
    with_anvaya: bool,
    overwrite: bool,
    model: str,
) -> None:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("Missing GEMINI_API_KEY environment variable.")

    path = CORPUS_DIR / f"{text_id}.json"
    if not path.exists():
        raise SystemExit(f"Corpus file not found: {path}")

    doc = json.loads(path.read_text(encoding="utf-8"))
    verses = doc.get("verses", [])
    total = len(verses)

    end = total if limit <= 0 else min(total, start - 1 + limit)
    target_indices = [
        idx
        for idx in range(max(0, start - 1), end)
        if overwrite or not (verses[idx].get("translation") or "").strip()
    ]

    if not target_indices:
        print(f"Nothing to translate in {path.name} (range {start}..{end}).")
        return

    print(
        f"Translating {len(target_indices)} passages from {doc.get('title', text_id)} "
        f"(range {start}..{end}, batch={batch_size}, model={model})..."
    )

    for pos in range(0, len(target_indices), batch_size):
        chunk_indices = target_indices[pos : pos + batch_size]
        items_input = [
            {
                "index": i,
                "ref": verses[i].get("ref", ""),
                "devanagari": verses[i].get("devanagari", ""),
            }
            for i in chunk_indices
        ]

        extra_fields = (
            '- "anvaya": natural Sanskrit prose word order (empty string if already prose)\n'
            '- "word_meanings": object mapping each Devanagari word to a brief English gloss\n'
            if with_anvaya
            else ""
        )

        prompt = (
            f"You are an expert Sanskrit scholar translating '{doc.get('title', text_id)}'.\n"
            "Return a JSON array with one object per input item containing:\n"
            '- "index": integer matching input\n'
            '- "translation": clear, accurate English translation\n'
            f"{extra_fields}\n"
            f"Input passages:\n{json.dumps(items_input, ensure_ascii=False)}"
        )

        for attempt in range(3):
            try:
                results = call_gemini(api_key, model, prompt)
                by_idx = {int(r["index"]): r for r in results if "index" in r}
                updated = 0
                for idx in chunk_indices:
                    res = by_idx.get(idx)
                    if not res:
                        continue
                    tr = (res.get("translation") or "").strip()
                    if tr:
                        verses[idx]["translation"] = tr
                        updated += 1
                    if with_anvaya and (res.get("anvaya") or "").strip():
                        verses[idx]["anvaya"] = res["anvaya"].strip()
                    meanings = res.get("word_meanings")
                    if isinstance(meanings, dict):
                        for w in verses[idx].get("words", []):
                            m = meanings.get(w["word"])
                            if m and (overwrite or not w.get("meaning")):
                                w["meaning"] = str(m).strip()

                path.write_text(
                    json.dumps(doc, ensure_ascii=False, indent=2) + "\n",
                    encoding="utf-8",
                )
                print(
                    f"  Saved batch {pos + 1}..{pos + len(chunk_indices)} "
                    f"({updated} translations written)"
                )
                break
            except (urllib.error.URLError, json.JSONDecodeError, KeyError, ValueError) as exc:
                if attempt == 2:
                    raise SystemExit(f"Failed batch starting at index {chunk_indices[0]}: {exc}")
                print(f"  Retry {attempt + 1}/2 after error: {exc}")
                time.sleep(2 * (attempt + 1))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Batch-translate a corpus JSON file via Gemini.")
    parser.add_argument("--id", required=True, help="Corpus text ID (e.g. meghadutam, hitopadesha)")
    parser.add_argument("--start", type=int, default=1, help="1-based starting verse index")
    parser.add_argument("--limit", type=int, default=0, help="Max verses to inspect (0 = all)")
    parser.add_argument("--batch-size", type=int, default=10, help="Verses per API call")
    parser.add_argument("--with-anvaya", action="store_true", help="Also generate prose Anvaya & word glosses")
    parser.add_argument("--overwrite", action="store_true", help="Re-translate verses that already have translations")
    parser.add_argument(
        "--model",
        default=os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"),
        help="Gemini model name",
    )
    args = parser.parse_args()

    translate_text(
        text_id=args.id,
        start=args.start,
        limit=args.limit,
        batch_size=args.batch_size,
        with_anvaya=args.with_anvaya,
        overwrite=args.overwrite,
        model=args.model,
    )
