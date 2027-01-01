import re, sys, json, html, collections
import pdfplumber

def bbox_pages(path):
    """-> list of pages, each a list of (xmin,ymin,xmax,ymax,text) lines."""
    s = open(path, encoding="utf-8").read()
    pages = []
    for pm in re.finditer(r"<page[^>]*>(.*?)</page>", s, re.S):
        lines = []
        for lm in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>', pm.group(1), re.S):
            words = re.findall(r">([^<]*)</word>", lm.group(5))
            lines.append((*map(float, lm.groups()[:4]), " ".join(html.unescape(w) for w in words)))
        pages.append(lines)
    return pages

def classify(ch):
    f = ch["fontname"]; sz = round(ch["size"], 1)
    col = ch.get("non_stroking_color") or ()
    if "Inter" in f:
        return None
    if "Bricolage" in f and sz == 9.5: return "id"
    if "Bricolage" in f and sz == 11.0: return "take"
    if "Devanagari-Semi" in f: return "take"
    if sz == 10.3: return "trans"
    if sz in (9.2, 10.0): return "comm"
    return "other:%s%s" % (sz, f[7:20])

def run(pdf, bbox, out):
    pages = bbox_pages(bbox)
    res = []
    with pdfplumber.open(pdf) as p:
        assert len(p.pages) == len(pages), (len(p.pages), len(pages))
        for pi, pg in enumerate(p.pages):
            chars = [(c, classify(c)) for c in pg.chars]
            chars = [(c, k) for c, k in chars if k]
            for (x0, y0, x1, y1, t) in pages[pi]:
                cnt = collections.Counter()
                for c, k in chars:
                    cy = (c["top"] + c["bottom"]) / 2
                    if y0 - 1 <= cy <= y1 + 1 and x0 - 2 <= c["x0"] <= x1 + 2:
                        cnt[k] += 1
                k = cnt.most_common(1)[0][0] if cnt else "none"
                pc = "".join(c["text"] for c in pg.chars
                             if y0 - 1 <= (c["top"] + c["bottom"]) / 2 <= y1 + 1 and x0 - 2 <= c["x0"] <= x1 + 2)
                res.append({"page": pi + 1, "y": y0, "x": x0, "k": k, "t": t, "p": pc})
    json.dump(res, open(out, "w"), ensure_ascii=False)
    print(out, len(res), collections.Counter(r["k"] for r in res).most_common(12))

if __name__ == "__main__":
    run(*sys.argv[1:4])
