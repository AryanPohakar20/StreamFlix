# 🎬 StreamFlix - Premium OTT Streaming Interface

StreamFlix is a modern, responsive, and highly immersive streaming platform landing page inspired by Netflix, Disney+, and Prime Video. Built using pure HTML5, CSS3, and Vanilla JavaScript, it incorporates glassmorphism, dynamic scrolling animations, particle systems, interactive detail overlays, and live data synchronization.

---

## ✨ Features

- **Obsidian Dark Theme**: Elegant obsidian dark palette (`#0B0B0B`) with custom geometric font scales (`Outfit` & `Inter`).
- **Interactive UI/UX Details**:
  - Transparent glassmorphic navigation bar that solidifies and blurs on scroll.
  - Full-screen cinematic hero banner with mouse-controlled layered parallax translation.
  - Interactive custom FAQ accordion with smooth height transitions.
  - Interactive carousels and grid selectors with intersection observers for scroll-triggered fades.
  - Floating background particle canvas rendering neon-like glowing spheres.
- **Dynamic Media Details Modal**:
  - Clicking any movie or webseries card dynamically injects an immersive detail spotlight overlay.
  - Generates 4 recommendations ("More Like This") of the same genre, which are fully clickable and update the spotlight content recursively.
- **Live Database Sync & Local Fallback**:
  - Dynamically fetches posters, backdrops, IMDb ratings, years, and descriptions from **The Movie Database (TMDB) API** on load.
  - Employs a robust offline local fallback catalog (`STREAMFLIX_DATA` in `data.js`) to ensure instant loading and zero runtime errors if the API key is not configured or fails.
- **Dedicated Genre Subpages**:
  - Implements 8 dedicated collections ([Action](action.html), [Comedy](comedy.html), [Thriller](thriller.html), [Romance](romance.html), [Horror](horror.html), [Anime](anime.html), [Documentary](documentary.html), [Sci-Fi](scifi.html)).
  - Each subpage houses both a **Blockbuster Movies Grid** and a **Trending Webseries Grid**.

---

## 🛠️ Installation & Setup

Since modern web browsers block asynchronous local file requests (like fetching the `.env` configuration file) under strict sandbox security rules, you must run the project on a local web server:

### Option 1: Live Server (VS Code Extension)
1. Open the project folder in VS Code.
2. Ensure you have the **Live Server** extension installed.
3. Click the **"Go Live"** button in the bottom right corner of your VS Code window.
4. Your browser will launch the site at `http://127.0.0.1:5500/index.html`.

### Option 2: Node.js Static Server (http-server)
If you have Node.js installed, open a terminal in the project directory and run:
```bash
npx http-server -p 8000
```
Then visit: `http://localhost:8000` in your web browser.

---

## ⚙️ TMDB API Key Configuration

To enable live data updates and high-resolution posters:
1. Open the `.env` file in the root directory.
2. Enter your TMDB API Key (v3) like so:
   ```env
   TMDB_API_KEY=your_actual_tmdb_api_key_here
   ```
3. Save the file and reload the webpage.

*Note: By default, standard servers like VS Code Live Server block dotfiles (`.env`) for security. If you receive a console warning, configure your server to allow dotfiles, or serve the directory using `npx http-server` which allows serving `.env` files.*

---

## 📂 Project Architecture

```
StreamFlix/
├── index.html           # Main homepage portal
├── action.html          # Action movies & webseries
├── comedy.html          # Comedy movies & webseries
├── thriller.html        # Thriller movies & webseries
├── romance.html         # Romance movies & webseries
├── horror.html          # Horror movies & webseries
├── anime.html           # Anime movies & webseries
├── documentary.html     # Documentary movies & webseries
├── scifi.html           # Sci-Fi movies & webseries
├── style.css            # Responsive layout & custom designs
├── data.js              # Offline fallback local catalog
├── script.js            # Core interactive behavior & TMDB fetcher
├── .env                 # API Key configuration
└── .gitignore           # Version control ignores
```
