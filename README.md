# Bookwise

Study wise: notes, practice questions and timed CBT exams for AFIT students
(Faculty of Computing for now). A web app (PWA) that works offline.

## Try it

Open the live link, then tap **Skip for now and look around** to explore without an account.
Accounts are in demo mode (saved on your device only) until Supabase is connected.

## Run it on your computer

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## PDFs

Every topic in `data/notes/` becomes a designed PDF (`pdf/template.typ`). GitHub builds them
on every push (`.github/workflows/deploy.yml`). To build them on your computer you need
[Typst](https://github.com/typst/typst/releases):

```bash
python pdf/build.py
```

PDFs are written to `pdfs/<course>/<topic>.pdf`.
