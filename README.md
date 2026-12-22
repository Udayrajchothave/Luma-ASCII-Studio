# Luma ASCII Studio

Turn a photo or video into animated ASCII art in your browser. Move your pointer through the image to pull individual characters out of place, then watch them settle back into the grid.

![Animated ASCII eye close-up](assets/preview.gif)

## Run it locally

**Quick start on Windows** — Extract the ZIP, open the `offline` folder and double-click `Luma-ASCII-Studio.html` in Chrome or Edge. That single file includes the demo video and all the code. You can move it to another folder.

**For editing** — Open the extracted folder in VS Code. Start a local server from the folder containing `index.html`. With Python 3 installed on Windows, run this command in PowerShell.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

On macOS or Linux, use `python3 -m http.server 8000 --bind 127.0.0.1`. Open [localhost:8000](http://localhost:8000/) in your browser. Press Ctrl+C in the terminal to stop the server. You can also use VS Code Live Server with the root `index.html`. Opening the split project directly from disk can trigger browser canvas restrictions.

The app uses standard browser APIs. It needs no package installation, API key or backend. The development server only serves static files.

## Use the studio

1. Click **Upload media** or drag an image or video onto the page. Media stays in your browser. Reloading restores the built-in eye demo.
2. Adjust **Columns**, **Contrast**, **Brightness**, colour and symbol set. Fewer columns make individual symbols larger.
3. For an uploaded video, use **Video speed** beside the playback buttons. The slider runs from 0.2× to 4×. Click the multiplier to return to 1×.
4. Try **Scatter**, replay the formation, or use focus mode. Escape exits focus mode.
5. Choose **Export** for a PNG frame or up to 10 seconds of silent WebM recording. Recording captures the live canvas, including pointer interactions. Browser codec support varies. Try Chrome or Edge with a WebM video if another format fails.

## Project files

| Path | Purpose |
| --- | --- |
| `index.html` | Entry page and controls |
| `css/style.css` | Desktop and mobile styling |
| `js/engine.js` | Grid layout, brightness mapping and glyph drawing |
| `js/studio.js` | Source selection, animation, cursor trail, playback and exports |
| `assets/eyes.webm` | Original AI-assisted six-second animated eye demo |
| `assets/preview.gif` | Animated preview for this README |
| `offline/Luma-ASCII-Studio.html` | Portable app with the video embedded |
| `tools/build_offline.py` | Optional Python 3 script to rebuild the portable app |
| `.gitignore` | Excludes editor settings and local files |
| `.nojekyll` | Keeps GitHub Pages deployment static |

Edit the source files at the root and in `css` and `js`. Run `py tools/build_offline.py` on Windows or `python3 tools/build_offline.py` on macOS/Linux to refresh the portable copy before committing. The build uses the Python standard library and overwrites the portable copy. The README preview is separate.

## Upload to GitHub

Create an empty repository named `Luma-ASCII-Studio` at [github.com/new](https://github.com/new). Leave the README, license and .gitignore options unselected. Pick the visibility you want.

Open PowerShell inside the extracted folder that contains `index.html`. Replace `YOUR_USERNAME` with your GitHub username. These commands assume Git is installed and configured.

```powershell
git init
git add .
git status
git commit -m "Add Luma ASCII Studio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Luma-ASCII-Studio.git
git push -u origin main
```

Check the staged file list before committing. Keep private photos and test videos outside the repository. Sign in to GitHub if Git prompts you.

Alternatively, upload the extracted files and folders through the GitHub website. Keep `index.html` at the repository root. Preserve the relative folders for scripts, styles and assets.

## Optional GitHub Pages hosting

If you want to publish the app as a website, open the repository's **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then save. Use the site URL shown by GitHub when deployment finishes. Check the site's visibility before publishing.

## Verify your changes

- Confirm the animated eye demo loads and loops.
- Upload an image, change the contrast, then export a PNG.
- Upload a video, try 0.5× and 2×, then click the multiplier to reset.
- Record a short WebM and replay it. Confirm the clip has no audio.
- Rebuild and open the portable copy to check that it includes your changes.
