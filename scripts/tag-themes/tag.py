#!/usr/bin/env python3
"""Heuristic life-theme tagging for data/verses/NN.json.

AUTO-GENERATED TAGS, NOT HUMAN REVIEWED. Each verse is scored per theme from keyword hits in the English
translation, the plain-words takeaway, the commentary and the Hindi meaning (takeaway counts most), plus a small
prior per chapter. The top 1-3 themes are kept. Verses that already have themes (the 5 hand-tagged samples) are
left untouched. Re-runnable: `python3 scripts/tag-themes/tag.py`; pass --force to retag everything except samples.
Theme ids must match lib/themes.ts.
"""
import glob, json, re, sys

KEYWORDS = {
  "peace": r"peace|peaceful|calm|tranquil|serene|serenity|content(ed|ment)|equanim|even-?minded|balanced|sorrow|grief|stillness|rest\b|anxi|worr",
  "focus": r"medita|concentrat|one-?pointed|steady|steadfast|attention|absorb|mind (is )?(fixed|restless|wander)|yoga|discipline|practice|single-?minded|intellect",
  "duty": r"duty|duties|dharma|action|work\b|works\b|perform|svadharma|one's own|sacrifice|karma|responsib|obligat|task|righteous|service|battle|fight",
  "overcoming-doubt": r"doubt|confus|bewilder|delusion|perplex|uncertain|ignorance|ignorant|darkness|question|hesitat|dejection|despond|grief|faint|puzzl|infatuat",
  "courage": r"courage|fearless|fear\b|fearle|strength|heroi|valou?r|brave|arise|stand up|determin|resolve|fight|vigou?r|might|power",
  "detachment": r"detach|attachment|fruit|fruits|renounc|relinquish|abandon|desire|craving|greed|without (expecting|attachment)|unattached|free from (desire|attachment)|outcome|result",
  "devotion": r"devot|love|worship|surrender|take refuge|refuge|offer|faith|bhakti|beloved|dear to me|remember me|fix (thy|your) mind on me|me alone|to me\b|trust",
  "self-mastery": r"self-?control|control (the|your|thy|of)|restrain|master|senses|subdue|conquer|discipline|self-?restraint|lust|anger|temperance|purif|lower self|higher self|elevate|friend|enemy",
  "resilience": r"endure|bear\b|patien|persever|tolerat|heat and cold|pleasure and pain|success and failure|gain and loss|impermanen|come and go|unshaken|undisturbed|hardship|adversit|suffer|pain",
  "wisdom": r"knowledge|wisdom|wise|knower|truth|soul|atman|eternal|immortal|imperishable|brahman|consciousness|realis|discern|insight|jnana",
}
# Small per-chapter prior (added to the score) so thematically obvious chapters lean the right way.
CHAPTER_PRIOR = {
  1: {"overcoming-doubt": 2, "peace": 1},
  2: {"wisdom": 1, "overcoming-doubt": 1, "resilience": 1},
  3: {"duty": 2, "detachment": 1},
  4: {"wisdom": 1, "duty": 1},
  5: {"detachment": 1, "peace": 1},
  6: {"focus": 2, "self-mastery": 1},
  7: {"wisdom": 1, "devotion": 1},
  8: {"devotion": 1, "focus": 1},
  9: {"devotion": 2},
  10: {"devotion": 1, "wisdom": 1},
  11: {"courage": 1, "devotion": 1},
  12: {"devotion": 2, "peace": 1},
  13: {"wisdom": 2},
  14: {"self-mastery": 1, "wisdom": 1},
  15: {"wisdom": 1, "devotion": 1},
  16: {"self-mastery": 2, "duty": 1},
  17: {"self-mastery": 1, "focus": 1},
  18: {"duty": 1, "devotion": 1, "detachment": 1},
}
COMPILED = {t: re.compile(p, re.I) for t, p in KEYWORDS.items()}
MIN_SCORE = 3  # a theme needs at least this score (after the chapter prior) to be kept

def score(v):
    fields = [(v["english"], 2), (v["takeaway"]["en"], 3), (v.get("commentary", ""), 1)]
    s = {}
    for t, rx in COMPILED.items():
        total = 0.0
        for text, w in fields:
            hits = len(rx.findall(text or ""))
            total += w * min(hits, 2)  # cap per field so long verses do not dominate
        s[t] = total + CHAPTER_PRIOR.get(v["chapter"], {}).get(t, 0)
    return s

def tag(v):
    s = score(v)
    ranked = sorted(s.items(), key=lambda kv: (-kv[1], kv[0]))
    picked = [t for t, sc in ranked[:3] if sc >= MIN_SCORE]
    if not picked:  # fall back to the strongest theme, or the chapter's main prior
        prior = CHAPTER_PRIOR.get(v["chapter"], {})
        picked = [max(prior, key=prior.get)] if prior else [ranked[0][0]]
    return picked

def main():
    force = "--force" in sys.argv
    n = tagged = 0
    for f in sorted(glob.glob("data/verses/*.json")):
        verses = json.load(open(f, encoding="utf-8"))
        for v in verses:
            n += 1
            if v["themes"] and not force:
                continue
            if v["id"] in {"2.14", "2.47", "4.7", "6.5", "18.66"}:
                continue  # hand-tagged samples
            v["themes"] = tag(v)
            tagged += 1
        with open(f, "w", encoding="utf-8") as fh:
            json.dump(verses, fh, ensure_ascii=False, indent=1)
            fh.write("\n")
    print(f"{tagged} of {n} verses tagged")

if __name__ == "__main__":
    main()
