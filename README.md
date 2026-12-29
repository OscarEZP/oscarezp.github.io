# Oscar Zambrano — 3D Interactive Portfolio Game

Interactive 3D developer studio built in vanilla JavaScript + Three.js (zero build step, 100% static and GitHub Pages ready).

## Features
- **Bilingual Start Screen (ES / EN)**: Choose Spanish or English on launch, or toggle anytime from the top HUD.
- **3D Character with Oscar's Face**: Seated at a dual-monitor workstation with animated typing, head-tracking, wave/celebrate emotes, and a live HUD toggle between **3D Stylized Likeness** (`assets/oscar-avatar.png`) and **Real Photo** (`assets/oscar-face.jpg`).
- **7 Interactive 3D Stations + Desk Robot**:
  1. `1` — **My Career / Mi Carrera** (Main Monitor · 2014–2026 full timeline)
  2. `2` — **Skills & Certifications** (Vertical Skill Matrix monitor)
  3. `3` — **GitHub & Projects** (Neon sign · `github.com/OscarEZP`)
  4. `4` — **Download CV / Descargar CV** (Desk PDF folder · instant download + preview of `Oscar_Zambrano_CV.pdf`)
  5. `5` — **Hobbies** (Shelf with gamepad, spinning travel globe & headphones)
  6. `6` — **Recommendations / Recomendaciones** (Wall plaques & trophy)
  7. `7` — **Contact / Contacto** (Desk smartphone stand with copy-email & links)
  - **Bonus**: Click **Oscar** or the **Alisys Desk Robot** to trigger animations, RPG dialogue, and XP achievements!

## Run Locally
```bash
python3 -m http.server 8765
```
Then open `http://localhost:8765`.

## Customize Content
- Edit **`data/profile.js`** to update hobbies, paste verbatim LinkedIn recommendations, add projects, or tweak fun facts.
- Replace **`assets/Oscar_Zambrano_CV.pdf`** whenever you update your PDF resume.
- Deploy directly to **GitHub Pages** by pushing this folder to a repo (e.g. `OscarEZP/Curriculum`).
