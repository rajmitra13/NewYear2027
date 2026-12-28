# 2027 Midnight Keepsake — New Year Website

A zero-dependency, interactive New Year's Eve & 2027 keepsake website designed as a romantic surprise. It works directly by opening `index.html` in any modern browser **or** hosting on GitHub Pages, Netlify, or Vercel — no Node.js or build tools required.

---

## Features Included

1. **Wax-Sealed Entrance Ritual & Random Sky Vignettes** — Glowing midnight invitation with random animated sky vignettes (**Scooty Ride Together**, **Amusement Park Ferris Wheel**, and **Hand Holding** under the stars).
2. **Live Countdown, Midnight Fireworks & Champagne Clink** — Counts down to `Jan 1, 2027 00:00:00` (plus an optional `nextReunionDate` countdown), includes **"Preview Midnight Toast"**, heart-shaped fireworks, click-anywhere sky fireworks, and an animated **Clink Glasses** toast ritual.
3. **"Our 27-Star Kissing Constellation" (`config/constellation.js`)** — Custom 27-star geometric constellation forming the silhouette of two profiles meeting at the center (`13 + 1 + 13 = 27`, twin Life Path `9`s uniting into `27` without embedding any photo or personal dates), with an interactive **Trace the Kiss** animation and 27 click-to-reveal star photo/video slots.
4. **35mm Memory Reel & Video Theatre (`config/memories.js`)** — Completely separate archive supporting unlimited photos and videos side by side.
5. **Midnight Arcade (3 Interactive Experiences)**:
   - **Sparkler Light-Painter** — Paint glowing words & hearts with fizzing sparklers (plus auto-draw heart/2027 and PNG Polaroid download).
   - **2026 Couple Vibe Check** — 12-question bank dealing fresh unseen questions every time you click **Play Again**.
   - **2027 Date Night Wheel** — 12-activity physics-driven spinner wheel for long-distance date nights.
6. **Flip Keepsake Cards ("Little Things I Adore")** — 9 tactile 3D flip cards (inspired by Twin Life Path 9) + random draw button.
7. **2027 Wishing Sky & Sealed Time Capsule** — Release larger glowing wish lanterns and seal a secret note to unlock on Dec 31, 2027 (with downloadable `.txt` receipt).
8. **Wax-Sealed Midnight Letter** — Unfolding New Year love letter sealed until you break the wax seal + 3 procedural Web Audio soundscapes.
9. **Secret Meteor Shower Easter Egg** — Tap `2026 → 2027` in the header 3 times (or type `love`) to trigger a secret starlight shower and hidden note!
10. **Discreet Creator Studio (`✎ Customize & Media Preview`)** — Accessible via the small button in the footer (or pressing `Shift + E`) to preview local photos/videos directly in the browser and generate ready-to-paste `config/memories.js` and `config/site-data.js` files.

---

## How to Add Your Pictures & Videos Later

Your **27-Star Constellation** and your **Memory Reel** are completely separate:

### A. 27 Constellation Star Moments (`config/constellation.js`)
- Copy up to **27 photos or videos** (one per star `S01`–`S27`) into `media/constellation/` (e.g. `star-01.jpg`, `star-14.mp4`).
- Open [`config/constellation.js`](config/constellation.js) and set `type` (`"image"` or `"video"`) and `src` on each of the 27 stars (`"media/constellation/star-01.jpg"`).
- These 27 star moments **only** pop up when someone clicks a star dot in the Constellation.

### B. Unlimited Memory Reel (`config/memories.js`)
1. **Drop your files into the Memory Reel folders:**
   - Photos (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`): put them in `media/photos/`
   - Videos (`.mp4`, `.webm`, `.mov`): put them in `media/videos/`

2. **Connect or add more entries in [`config/memories.js`](config/memories.js):**
   Open `config/memories.js`, set `src` on existing frames, and duplicate any block to add as many more photos & videos as you like!

   ```js
   {
     id: "mem-01",
     frameCode: "EXP 01",
     type: "image",
     src: "media/photos/our-favorite-photo.jpg",
     poster: "",
     chapter: "milestones",
     chapterLabel: "Milestones",
     date: "March 14, 2026",
     location: "Our First Trip",
     title: "The Night We Couldn't Stop Laughing",
     caption: "Write the story behind this photo here...",
   }
   ```

   For a video:
   ```js
   {
     id: "mem-02",
     frameCode: "REEL 02",
     type: "video",
     src: "media/videos/roadtrip-clip.mp4",
     poster: "media/photos/roadtrip-cover.jpg", // optional thumbnail
     ...
   }
   ```

   > **Tip for GitHub Pages / Web Hosting:** Keep video files reasonably sized (under ~25–50 MB each in `.mp4` H.264) so they stream fast on mobile phones!

3. **Personalize your names, love letter, and reasons:**
   Edit [`config/site-data.js`](config/site-data.js).

---

## How to Preview & Share

- **Local preview:** Double-click `index.html` to open it in Chrome, Edge, Brave, or Safari.
- **Free online hosting (to send her a link):**
  - Push this folder to a **GitHub** repository and enable **GitHub Pages** (`Settings → Pages → Deploy from branch`).
  - Or drag-and-drop the entire folder onto [Netlify Drop](https://app.netlify.com/drop) for an instant private URL.
