# Graphic Portfolio Template

A lightweight, single-page digital portfolio built with semantic HTML, CSS, and vanilla JavaScript — no build tools or external dependencies required.

## Files

- `index.html` — Semantic page structure, navigation, sections, and accessible saved-projects drawer.
- `styles.css` — Strict grid layout, single sans-serif typography (`Inter` with system grotesque fallback), bold four-color palette (warm white, near-black, electric blue, vivid orange), responsive breakpoints, and `prefers-reduced-motion` support.
- `content.js` — **Single file to edit** for your name, role, bio, projects, skills, email, and links. All missing details are left as editable bracketed placeholders.
- `app.js` — Renders content safely from `content.js`, handles `localStorage` project bookmarking, filter switching, drawer focus trapping, copy-email feedback, and active section highlighting.

## How to customize

1. Open `content.js` and replace each bracketed placeholder (for example `[YOUR NAME]`, `[YOUR ROLE]`, `[YOUR EMAIL]`, and `[PROJECT 01 TITLE]`).
2. **Project screenshots:** Place your own image files in an `assets/` folder next to `index.html`, then set a project's `image` field to `"./assets/your-image.png"` and update `imageAlt`. Leave `image: null` to keep the labeled geometric placeholder.
3. **Links & email:**
   - Replace `contact.email` with a real email address (no brackets) to automatically enable the clickable `mailto:` link.
   - Add full `https://` URLs to `liveUrl`, `sourceUrl`, or `contact.links[].url`. Empty values display a non-clickable placeholder instead of a broken link.
4. **Add or remove projects/skills:** Add or delete items in `work.projects`, `skills.categories`, `about.interests`, or `about.approach`.

## Preview locally

- **Using npm:** From the outer `graphic-portfolio` folder (the folder containing this project folder), run `npm start` and open `http://localhost:8000`. No `npm install` or Python installation is needed.
- **Direct open:** Double-click `index.html` to open it in your browser (scripts are loaded without ES modules so it works directly over `file://`).
