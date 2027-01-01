# Importing the verse data from the Gita Daily PDFs

Needs `pdftotext` (poppler), `pdfplumber` and `indic_transliteration` (`pip install pdfplumber indic_transliteration`).

```bash
W=/tmp/gita && mkdir -p $W
pdftotext -bbox-layout bhagavad-gita-english.pdf $W/en.bbox.html
pdftotext -bbox-layout bhagavad-gita-hindi.pdf   $W/hi.bbox.html
python3 -I scripts/import-gita/extract.py bhagavad-gita-english.pdf $W/en.bbox.html $W/en.lines.json
python3 -I scripts/import-gita/extract.py bhagavad-gita-hindi.pdf   $W/hi.bbox.html $W/hi.lines.json
# samples.json: the previous hand-written sample verses (their takeaway/themes/transliteration are kept); use "-" for none
python3 -I scripts/import-gita/assemble.py $W samples.json data/verses
```

`extract.py` labels every text line by its font (verse id, Sanskrit, translation, takeaway, explanation). The PDFs' Devanagari text layer inserts spurious spaces inside words (`कु छ`, `के वल`, `हृषीके शो`), so `fixsp.py` takes the glyphs from `pdftotext` and the real word gaps from `pdfplumber`'s explicit space characters. `assemble.py` prints a report of verses with missing fields.
