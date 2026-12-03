# E-RAIL – Website (DE / EN / TR)

Statische Website der E-RAIL GmbH, Tochterunternehmen von Emreray.

- `src/` – Quellen: `content.mjs` (Texte & Firmendaten), `legal.mjs` (Impressum/Datenschutz), `build.mjs` (Generator), `styles.css`, `main.js`, `assets/`
- `dist/` – fertige Website zum Hochladen

```bash
node src/build.mjs                          # baut dist/
cd dist && python3 -m http.server 8765      # Vorschau: http://localhost:8765/
```

Vor dem Livegang: Platzhalter-Firmendaten in `src/content.mjs` (Adresse, Register, USt-ID, Domain) ersetzen und Rechtstexte prüfen lassen.
