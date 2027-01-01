import sys, json, re, collections, unicodedata
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixsp import fix_spaces  # noqa
from indic_transliteration import sanscript

def load(path):
    d = json.load(open(path))
    out = collections.OrderedDict(); cur = None; started = False
    for r in d:
        k, t = r["k"], r["t"].strip()
        if k == "id" and re.fullmatch(r"\d+\.\d+", t):
            cur = t; out[cur] = {"sa": [], "tr": [], "tk": [], "cm": [], "page": r["page"]}; started = False; continue
        if cur is None: continue
        dev = any("\u0900" <= c <= "\u097f" for c in t)
        if k.startswith("other:11.0NotoSerifDeva"): out[cur]["sa"].append(fix_spaces(t, r["p"]))
        elif k == "trans" and not started_bad(r): out[cur]["tr"].append(t)
        elif k == "take": out[cur]["tk"].append(fix_spaces(t, r["p"]) if dev else t)
        elif k == "comm": out[cur]["cm"].append(fix_spaces(t, r["p"]) if dev else t)
    return out

def started_bad(r):
    return r["t"].startswith("The Bhagavad Gita ·") or r["t"].startswith("श्रीमद्भगवद्गीता ·") or re.fullmatch(r"\d+", r["t"].strip())

MANUAL_HI = {"कर्ताहू ँ": "कर्ता हूँ", "पवित्रस्र ोत": "पवित्र स्रोत", "कर्मई श्वर": "कर्म ईश्वर"}

def clean_hi(s):
    s = re.sub(r"\s+", " ", s).strip()
    for a, b in MANUAL_HI.items(): s = s.replace(a, b)
    s = re.sub(r"\s+([\u093c\u093e-\u094d\u0901-\u0903])", r"\1", s)        # stray space before a combining sign
    s = re.sub(r"([\u0902\u0901])(?=[\u0905-\u0914])", r"\1 ", s)   # ं/ँ + independent vowel -> new word
    s = re.sub(r"\s+([,.;:?!।)\]])", r"\1", s)        # no space before punctuation
    s = re.sub(r"([(\[“])\s+", r"\1", s)
    s = re.sub(r"'\s+([^']*?)\s+'", r"‘\1’", s)        # ' x ' -> ‘x’
    s = re.sub(r"(?<=[\u0900-\u097F]) - (?=[\u0900-\u097F])", "-", s)  # कभी - कभी
    s = re.sub(r"\s+—\s+", " — ", s)
    s = re.sub(r"([,;:?!।])(?=[^\s\d\"'”’)\]])", r"\1 ", s)
    s = re.sub(r"\s+([,.;:?!।])", r"\1", s)
    return s.strip()

def clean_en(s):
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"(?<=[a-z])- (?=[a-z])", "-", s)
    return s

def fmt_sanskrit(text):
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s*[।॥]\s*$", "", text)
    segs = [s.strip() for s in re.split(r"\s*[।॥]\s*", text) if s.strip()]
    lines = []
    for i, s in enumerate(segs):
        last = i == len(segs) - 1
        lines.append(s + (" ॥" if last else " ।"))
    return "\n".join(lines)

def translit(sa):
    out = []
    for line in sa.split("\n"):
        line = re.sub(r"\s*[।॥]\s*$", "", line).strip()
        t = sanscript.transliterate(line, "devanagari", "iast")
        out.append(t)
    return "\n".join(out)

def main(work, samples_path, out_dir):
    en = load(work + "/en.lines.json"); hi = load(work + "/hi.lines.json")
    samples = {v["id"]: v for v in json.load(open(samples_path))} if samples_path != "-" else {}
    issues = collections.defaultdict(list)
    verses = []
    assert list(en) == list(hi), "id order differs"
    for vid in en:
        e, h = en[vid], hi[vid]
        c, v = map(int, vid.split("."))
        sa_e = re.sub(r"\s+", " ", " ".join(e["sa"])).strip()
        sa_h = re.sub(r"\s+", " ", " ".join(h["sa"])).strip()
        if re.sub(r"\s", "", sa_e) != re.sub(r"\s", "", sa_h): issues["sanskrit_differs_between_pdfs"].append(vid)
        if not sa_e: issues["no_sanskrit"].append(vid)
        sa = fmt_sanskrit(sa_e)
        tr = clean_en(" ".join(e["tr"]))
        if not tr: issues["no_english_translation"].append(vid)
        tke = clean_en(" ".join(e["tk"])); cme = clean_en(" ".join(e["cm"]))
        tkh = clean_hi(" ".join(h["tk"])); cmh = clean_hi(" ".join(h["cm"]))
        if not tke: issues["no_takeaway_en"].append(vid)
        if not tkh: issues["no_takeaway_hi"].append(vid)
        if not cmh: issues["no_hindi_meaning"].append(vid)
        if not cme: issues["no_commentary_en"].append(vid)
        rec = {"id": vid, "chapter": c, "verse": v, "sanskrit": sa, "transliteration": translit(sa),
               "hindi": cmh, "english": tr, "takeaway": {"en": tke, "hi": tkh}, "themes": []}
        if cme: rec["commentary"] = cme
        if vid in samples:  # keep the hand-written takeaway, themes and transliteration of the original samples
            s0 = samples[vid]
            rec["takeaway"], rec["themes"], rec["transliteration"] = s0["takeaway"], s0["themes"], s0["transliteration"]
        verses.append(rec)
    os.makedirs(out_dir, exist_ok=True)
    for ch in range(1, 19):
        part = [x for x in verses if x["chapter"] == ch]
        with open(f"{out_dir}/{ch:02d}.json", "w", encoding="utf-8") as f:
            json.dump(part, f, ensure_ascii=False, indent=1); f.write("\n")
    print(len(verses), {k: len(v) for k, v in issues.items()})
    for k, v in issues.items(): print(k, v[:15])
    cnt = collections.Counter(x["chapter"] for x in verses); print(sorted(cnt.items()))
    return verses
if __name__ == "__main__": main(*sys.argv[1:4])
