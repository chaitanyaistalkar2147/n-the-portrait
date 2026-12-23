# N — The Portrait

A small static website that animates falling `N` characters into a portrait using the supplied reference image as a brightness map. It uses only HTML, CSS and vanilla JavaScript, so it can be hosted with GitHub Pages.

## Preview locally

Open `index.html` in a modern browser. If your browser blocks local image loading, run a simple local server from this folder (for example, `python -m http.server 8000`) and open `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a new GitHub repository, for example `n-the-portrait`.
2. Upload `index.html`, `style.css`, `script.js`, `README.md`, and the `assets` folder (including `reference.png`) to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. Wait for GitHub Pages to publish. Your site URL will appear in the Pages section.

The page currently has no message text. Replace `assets/reference.png` with a better prepared N-character portrait later, keeping the same filename, if you want to update the final shape.
