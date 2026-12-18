"""Build apps/cms/data/seed.json from breeds.source.py and images.source.json.

Run from the repo root:  python3 apps/cms/data/build_seed.py
seed.json is what Strapi's bootstrap loads into an empty database, and what the web
snapshot falls back to. Keep it committed.
"""
import json
import math
import re
import runpy
from pathlib import Path

HERE = Path(__file__).parent
BREEDS = runpy.run_path(str(HERE / "breeds.source.py"))["BREEDS"]
IMAGES = json.loads((HERE / "images.source.json").read_text())

TRAIT_KEYS = ["energy", "shedding", "grooming", "kidFriendly", "apartment",
              "beginnerFriendly", "aloneTolerance", "otherPets", "trainability", "watchdog", "quietness"]

SOURCES = {
    "WP": ("Wikipedia", "CC BY-SA 4.0"),
    "WD": ("Wikidata", "CC0 1.0"),
    "MC": ("McMillan et al. 2024, Scientific Reports 14:531", "CC BY 4.0"),
}
MC_URL = "https://doi.org/10.1038/s41598-023-50458-w"


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def size_category(kg_max: float) -> str:
    if kg_max <= 5:
        return "toy"
    if kg_max <= 15:
        return "small"
    if kg_max <= 30:
        return "medium"
    if kg_max <= 45:
        return "large"
    return "giant"


def source_url(code: str, b: dict) -> str:
    if code == "WP":
        return f"https://en.wikipedia.org/wiki/{b['wp']}"
    if code == "WD":
        return f"https://www.wikidata.org/wiki/{b['qid']}"
    return MC_URL


def fmt_range(lo, hi, unit):
    lo_s = f"{lo:g}"
    hi_s = f"{hi:g}"
    return f"{lo_s} {unit}" if lo == hi else f"{lo_s}–{hi_s} {unit}"


def faqs(b: dict, t: dict) -> list:
    name = b["name"]
    level = {1: "very low", 2: "low", 3: "moderate", 4: "high", 5: "very high"}
    out = [
        {
            "question": f"How much exercise does a {name} need?",
            "answer": f"We rate its energy as {level[t['energy']]} ({t['energy']} out of 5). {b['care'].split('.')[0]}.",
        },
        {
            "question": f"Is a {name} good for apartment living?",
            "answer": (
                f"We rate it {t['apartment']} out of 5 for apartments. "
                + ("It usually settles well in a smaller home if its exercise needs are met."
                   if t["apartment"] >= 4 else
                   "It can manage with enough daily exercise, but a yard helps."
                   if t["apartment"] == 3 else
                   "It is happier with more space and a yard to use.")
            ),
        },
        {
            "question": f"Does a {name} shed a lot?",
            "answer": (
                f"We rate its shedding {t['shedding']} out of 5. "
                + ("It sheds very little, which some people with allergies find easier. No dog is truly allergy-free."
                   if t["shedding"] <= 1 else
                   "It sheds lightly; expect some hair around the house."
                   if t["shedding"] == 2 else
                   "Expect regular hair on floors and furniture, more during seasonal moults.")
            ),
        },
    ]
    return [dict(f, order=i) for i, f in enumerate(out)]


def similar(slug: str, rows: list, n: int = 3) -> list:
    """Nearest breeds by trait distance, with size as a tie-breaker. Deterministic."""
    order = ["toy", "small", "medium", "large", "giant"]
    me = next(r for r in rows if r["slug"] == slug)

    def dist(o):
        d = sum((me["traits"][k] - o["traits"][k]) ** 2 for k in TRAIT_KEYS)
        d += 2 * (order.index(me["size"]) - order.index(o["size"])) ** 2
        return math.sqrt(d)

    others = sorted((o for o in rows if o["slug"] != slug), key=lambda o: (dist(o), o["name"]))
    return [o["slug"] for o in others[:n]]


def main():
    rows = []
    for b in BREEDS:
        t = dict(zip(TRAIT_KEYS, b["traits"]))
        assert all(1 <= v <= 5 for v in t.values()), b["name"]
        slug = slugify(b["name"])
        kg_lo, kg_hi = b["kg"]
        cm_lo, cm_hi = b["cm"]
        assert kg_lo <= kg_hi and cm_lo <= cm_hi, b["name"]

        used = {}
        for field, code in (("origin", b["origin_src"]), ("weight", b["kg_src"]), ("height", b["cm_src"])):
            used.setdefault(code, []).append(field)
        life = b.get("life")
        if life:
            used.setdefault(b["life_src"], []).append("lifespan")
        sources = [
            {"label": SOURCES[c][0], "url": source_url(c, b), "licence": SOURCES[c][1], "covers": ", ".join(f)}
            for c, f in used.items()
        ]

        img = IMAGES[b["qid"]]
        row = {
            "name": b["name"],
            "slug": slug,
            "summary": b["summary"],
            "origin": b["origin"],
            "size": size_category(kg_hi),
            "weightKgMin": kg_lo,
            "weightKgMax": kg_hi,
            "heightCmMin": cm_lo,
            "heightCmMax": cm_hi,
            "lifespanMin": life[0] if life else None,
            "lifespanMax": life[1] if life else None,
            "lifespanNote": (
                b["life_note"] if b.get("life_note")
                else "Median lifespan in a large UK study" if life and b["life_src"] == "MC"
                else "Typical range from Wikidata" if life
                else "Not recorded in our sources"
            ),
            "traits": t,
            "careNotes": b["care"],
            "watchOut": b["watch"],
            "image": {
                "url": img["url"],
                "width": img["width"],
                "height": img["height"],
                "alt": f"A {b['name']}",
                "author": img["author"],
                "licence": img["licence"],
                "licenceUrl": img["licenceUrl"],
                "sourcePage": img["sourcePage"],
            },
            "sources": sources,
            "faqs": faqs(b, t),
        }
        rows.append(row)

    for r in rows:
        r["similarBreeds"] = similar(r["slug"], rows)

    rows.sort(key=lambda r: r["name"])
    assert len({r["slug"] for r in rows}) == len(rows)

    seed = {
        "siteSettings": {
            "siteName": "Kennel Compass",
            "tagline": "Find a dog breed that fits your life.",
            "disclaimer": "General information only, not veterinary or behavioural advice. Every dog is an individual; talk to a vet, breeder or rescue before you decide.",
            "ratingsNote": "Trait ratings (1 to 5) are our own editorial judgement, based on breed descriptions from open sources. They are not breed-club ratings.",
        },
        "quizQuestions": json.loads((HERE / "questions.json").read_text()),
        "breeds": rows,
    }
    (HERE / "seed.json").write_text(json.dumps(seed, indent=2, ensure_ascii=False) + "\n")
    print(f"Wrote seed.json: {len(rows)} breeds, {len(seed['quizQuestions'])} questions")


if __name__ == "__main__":
    main()
