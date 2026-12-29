# Oscar Zambrano: seven jobs, seven problems

Interactive 3D portfolio in vanilla JavaScript + Three.js (no build step, static, GitHub Pages ready). Bilingual, ES / EN.

## How it works
1. **Intro**: Oscar at his desk. The glowing orb is the event that travels through his career.
2. **Story**: seven 3D islands from Caracas (2014, dawn) to Málaga (2026, night). The visitor solves one small problem on each; only then does the panel show what Oscar did there.

   | Year | Job | Interaction |
   |---|---|---|
   | 2014 | Soporte S.P.I. · 4Geeks · PI | Bring three branches back up |
   | 2017 | KASTOR | Stack the floors with a crane |
   | 2018 | everis | Connect the data pipeline in order |
   | 2020 | Chek | Hold to grow to 2 million users |
   | 2023 | Talan | Drag the modules into the hexagon |
   | 2024 | Krell | Add instances through a traffic storm |
   | 2026 | Alisys | Guide the robot; its events reach the cluster |

3. **Finale**: chapter 8 is blank. The visitor types a company name, it appears on the wall, and the email to Oscar is pre-filled. The name is not sent anywhere else.
4. **Studio**: free exploration (career, stack, products, CV, hobbies, contact). The wall plaques replay each chapter.

Every chapter also has a button, so it can be finished with the keyboard. "Skip" and "Go to the studio" are always available.

## Recruiter view
Screening answers, six problems with proof, a vacancy check (runs in the browser, nothing is sent) and the CV itself. Direct links:
- `https://oscarezp.github.io/#recruiter`
- `https://oscarezp.github.io/#cv`
- Add `?lang=en` or `?lang=es` before the `#` to fix the language.

Texts and the skills dictionary live in `data/recruiter.js`. After replacing the PDF, run `tools/render_cv.sh` to refresh the page images.

## Files
- `data/story.js`: chapter texts, colours and technologies
- `data/profile.js`: career, projects, hobbies, contact and studio texts
- `js/story-world.js`: islands, mini-games, camera travel
- `js/story-ui.js`: story panel · `js/main.js`: modes and transitions
- `js/studio.js`, `js/character.js`, `js/ui.js`: the studio

## Run Locally
```bash
python3 -m http.server 8765
```
Then open `http://localhost:8765`.

## Customize Content
- Edit **`data/story.js`** for the chapters and **`data/profile.js`** for everything in the studio.
- Replace **`assets/Oscar_Zambrano_CV.pdf`** whenever you update your PDF resume.
- Deploy directly to **GitHub Pages** by pushing this folder to a repo (e.g. `OscarEZP/Curriculum`).

Google Analytics is off on localhost.
