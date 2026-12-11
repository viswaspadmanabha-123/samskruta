#!/usr/bin/env python3
"""
Rebuild public/data/learning/all-exercises.json and sync lessonCount /
exerciseCount / totalLessons / totalExercises in
public/data/learning/curriculum-index.json from levels/level-*.json.

Run this after adding or editing lessons or exercises in any level JSON file.
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEARNING_DIR = ROOT / "public" / "data" / "learning"
LEVELS_DIR = LEARNING_DIR / "levels"
INDEX_PATH = LEARNING_DIR / "curriculum-index.json"
ALL_EX_PATH = LEARNING_DIR / "all-exercises.json"


def sync() -> None:
    index_data = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    all_exercises: list[dict] = []
    total_lessons = 0
    total_exercises = 0

    for summary in index_data.get("levels", []):
        lvl_num = summary["level"]
        lvl_file = LEVELS_DIR / f"level-{lvl_num:02d}.json"
        if not lvl_file.exists():
            print(f"Warning: missing {lvl_file.name}")
            continue

        lvl_data = json.loads(lvl_file.read_text(encoding="utf-8"))
        lessons = lvl_data.get("lessons", [])
        exercises = lvl_data.get("exercises", [])

        summary["lessonCount"] = len(lessons)
        summary["exerciseCount"] = len(exercises)
        total_lessons += len(lessons)
        total_exercises += len(exercises)
        all_exercises.extend(exercises)

    index_data["totalLessons"] = total_lessons
    index_data["totalExercises"] = total_exercises

    INDEX_PATH.write_text(
        json.dumps(index_data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    ALL_EX_PATH.write_text(
        json.dumps(all_exercises, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"Synced {len(index_data.get('levels', []))} levels: "
        f"{total_lessons} lessons, {total_exercises} exercises."
    )


if __name__ == "__main__":
    sync()
