# Publish Maxxia on GitHub Pages (Windows)

## 1. Create a local repository
- Download and install [GitHub Desktop](https://desktop.github.com/). Sign in to your GitHub account.
- Choose **File → New repository**. Set Name to `Maxxia`; choose where to keep it on your PC. Leave Git ignore and license as None (the release already includes a .gitignore; choose a project license yourself if desired). Click Create repository.
- Select **Repository → Show in Explorer**. Extract the supplied **Maxxia_GitHub_Pages.zip** somewhere else, then copy its entire extracted contents into the repository folder. The `index.html`, `.nojekyll`, `src`, `assets`, and `data` must be directly in that repository, not inside an additional nested folder. Do not copy the ZIP itself. Do not copy old local saves or development archives.
- Back in GitHub Desktop, type `Initial public demo` in Summary and click **Commit to main**.

## 2. Publish
- Click **Publish repository**. For GitHub Free Pages the repository must be public: uncheck **Keep this code private**. This makes the included game files visible to the public; proceed when you are ready.
- Click **Publish repository**. Open **Repository → View on GitHub**.

## 3. Turn on the website
- In the repository on GitHub, select **Settings → Pages**.
- In Build and deployment, set Source to **Deploy from a branch**.
- Set Branch to **main** and the folder to **/(root)**. Click Save.
- GitHub will build and publish. Wait until Pages shows the site's link (normally within a few minutes, sometimes up to ten). The project URL is normally `https://YOUR-USERNAME.github.io/Maxxia/`. Use the exact URL GitHub displays. Enable HTTPS if the setting is available.
- Open that URL. Start a new game, enter the world, verify a town NPC, listen to the music after clicking the page, save, reload, and continue. Confirm the Join the Maxxia Discord link opens the community invite in a new tab. Export a save backup.

## Updating later
Extract a supplied update ZIP directly into the existing repository root, allowing Windows to replace the matching files (preserve the existing .git folder). Then commit and click **Push origin** in GitHub Desktop. Pages redeploys automatically. After deployment, refresh the game with Ctrl+F5 once so your browser retrieves the updated modules. Do not delete the repository or change its name/address unnecessarily, because browser saves belong to that address. The release manifest describes a particular build; regenerate it when rebuilding Maxxia.

## If something goes wrong
- 404: Check that Pages is set to main and /(root) and that index.html and .nojekyll are at the top level.
- Blank title/loading errors: Open the developer console (F12); check for missing files. Verify the entire contents of the ZIP were committed, not only index.html. Try Ctrl+F5.
- Music silent: click the game and check Options → Music & soundtrack. The full bank loads on first gesture; give it time.
- Save missing: Make sure you are in the same browser/profile and exact site address. Import a previously exported save. The local SQLite archive is not automatically synced.
- No server needed at the public URL. To preview locally, run Start Maxxia.bat; this is only a plain static web server, not the old archive API.

Official GitHub guides:
- [GitHub Desktop: creating a repository](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop)
- [Configure a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
