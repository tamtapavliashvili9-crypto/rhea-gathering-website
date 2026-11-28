# RHEA Gathering — website

Static site: `index.html`, `styles.css`, `app.js`, `config.js`. No build step.

## Run locally
    python3 serve.py
Then open http://localhost:5173

## Pages (links you can share)
- `#/`              home — the photo sphere
- `#/2027`          edition page for a year (lineup, videos, tickets if upcoming)
- `#/2026/videos`   jump straight to a section (lineup / videos / tickets)
- `#/info`          About RHEA (concept, Energy Cycle, place, editions, join, FAQ, contact)

## Add a new year → `config.js` → `editions`
Copy a block, change the year. The side timeline picks it up automatically.
- `status`: "upcoming" (shows tickets) or "archive"
- `dates`: { en, ka } or null for "Dates soon"
- `cover`: image or .mp4 for the top of the edition page
- `lineup`: "all", or a list of artist names, or [] for "announced soon"
- `videos`: { title, youtube: "https://www.youtube.com/embed/ID" } or { title, src: "assets/x.mp4" } or { title, link } (Instagram, opens new tab). Optional `poster`.
- `photos`: images shown on the sphere for that year
Set `current` to the year that opens by default.

Artist bios live once in `artists[]`; add `photo: "assets/artists/name.jpg"`.

## Media specs
- Photos: JPG/WebP, long side 1600 px, < 400 KB. Artist photos portrait 3:4.
- Cover video: MP4 (H.264), 1080p, 10–20 s loop, no audio, < 8 MB.

## To confirm before launch
- 2027 dates, ticket prices and tiers (current prices are placeholders)
- Organizer name on the About page (`organizer`, currently "Veldor Agency")
- Spelling of artists taken from Instagram handles (DALI, DADU JANELIDZE, JAX, SHOTA ORMOTSADZE, OBRITECH, LASHA NATROSHVILI, YAMOC, COME THIS FAR)
- Energy Cycle phase names (written as a concept), age limit, transfer policy

## Tickets: apply → face control → pay (demo)
1. Guest picks a pass and number of guests (max 4).
2. For every guest: full name, ID/passport, date of birth (under-18 blocked), Instagram/Facebook profile, selfie.
3. Phone verified with an SMS code → application saved with status "In review". Link: `#/apply/<ID>`.
4. Face control at `admin.html`: approve / reject each guest (keys J/K, A, R, O).
5. Approved guests pay (48-hour link) → named QR tickets. Rejected guests are never charged.

The demo keeps everything in the browser (`store.js`, localStorage). The real build needs:
server + database, private file storage for selfies, SMS provider, bank payment + webhook,
login-protected face-control page, signed QR codes, entrance scanner app,
and automatic deletion of personal data after the event.

## Brand files (assets/)
- `rhea-logo.svg` / `rhea-logo-black.svg` — RHEA wordmark + chrome ornament, vector (traced from the 2026 poster).
  If the designer has the original SVG/AI, replace these two files.
- `rhea-logo-2026-white.png`, `rhea-logo-white.png` (echo logo) — PNG versions.
- `favicon.png` — browser tab icon.

## Videos (assets/video/)
Re-encoded to H.264/AAC MP4 (plays on iPhone/Safari too) with `ffmpeg`:
    ffmpeg -i video.mp4 -i audio.mp4 -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 27 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart out.mp4
Cover frame: `ffmpeg -ss 8 -i out.mp4 -frames:v 1 out.jpg`
