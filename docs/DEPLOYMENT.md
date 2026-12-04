# GitHub Pages deployment

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Open the **Actions** tab and watch the **Deploy Galleon Polariscope to GitHub Pages** workflow.
4. When the workflow finishes successfully, open **Settings → Pages** and use the published site URL.

The workflow publishes the repository root as a static site. Three.js is loaded from jsDelivr, so the first online visit needs an internet connection. The service worker caches the local app shell and supplied artwork for later visits.

Expected URL pattern: https://yuva52162-cloud.github.io/Galleon-Polariscope-G1355/
