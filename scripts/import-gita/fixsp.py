import difflib, unicodedata

def ismark(c): return unicodedata.category(c).startswith("M")

def fix_spaces(T, P):
    """T: pdftotext text (complete glyphs, unreliable spaces). P: pdfplumber text (real spaces, NUL = glyph
    without unicode mapping). Returns T re-spaced after P's real spaces."""
    if not any("\u0900" <= c <= "\u097f" for c in T):
        return T
    T = unicodedata.normalize("NFD", T); P = unicodedata.normalize("NFD", P)
    toks = []  # ('c',ch) | ('n',) | ('s',)
    for c in P:
        if c == "\x00": toks.append(("n", ""))
        elif c.isspace(): toks.append(("s", ""))
        else: toks.append(("c", c))
    cidx = [i for i, t in enumerate(toks) if t[0] == "c"]
    tch = [c for c in T if not c.isspace()]
    sm = difflib.SequenceMatcher(None, [toks[i][1] for i in cidx], tch, autojunk=False)
    match = {}  # token index -> T index
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for t in range(i2 - i1): match[cidx[i1 + t]] = j1 + t
    cut = set()
    for si, t in enumerate(toks):
        if t[0] != "s": continue
        # left / right matched anchors
        l = si - 1
        while l >= 0 and l not in match: l -= 1
        r = si + 1
        while r < len(toks) and r not in match: r += 1
        if l < 0 or r >= len(toks): continue
        jl, jr = match[l], match[r]
        if jr <= jl: continue
        nl = sum(1 for k in range(l + 1, si) if toks[k][0] == "n")
        nr = sum(1 for k in range(si + 1, r) if toks[k][0] == "n")
        gap = list(range(jl + 1, jr))
        if not gap:
            cut.add(jl); continue
        j = jl
        while j + 1 < jr and (ismark(tch[j + 1]) or tch[j] == "\u094d"): j += 1
        if j + 1 >= jr: cut.add(j)
        elif nl: cut.add(jr - 1)
        elif nr: cut.add(j)
        else: cut.add(j)
    out = []
    for j, c in enumerate(tch):
        out.append(c)
        if j in cut: out.append(" ")
    return "".join(out).strip()
