# 🐟 Sushi Solver for Teta

A small web page that works out **how much sushi to order and from where**:

- who is eating, how hungry they are, and what they like (salmon, veggie, maki, nigiri…)
- allergies (no shellfish, no cream cheese)
- finds the **cheapest combination of menu items** at each restaurant that feeds everyone
- shows **who eats what and who pays how much**
- two ways to order: one **shared platter**, or **everyone their own** sets
- Finnish, Swedish and English
- koi swimming slowly in the background (turned off for people who choose reduced motion)

Menus are from 12 well-rated sushi restaurants on Wolt that deliver to Lauttasaari, collected on 12 Dec 2026.
They are saved in `data.js`, so the page never fetches anything. Prices change over time:
always check the final order in Wolt.

---

## Putting it online with GitHub Pages (about 10 minutes)

You need: a GitHub account and these 4 files: `index.html`, `style.css`, `app.js`, `data.js`
(this `README.md` is optional).

1. **Create a repository**
   - Go to <https://github.com/new>
   - Repository name: `sushi-solver` (this becomes part of the link)
   - Choose **Public** (free GitHub Pages needs a public repository)
   - Tick **Add a README file** → **Create repository**

2. **Upload the files**
   - In the new repository, click **Add file → Upload files**
   - Drag in `index.html`, `style.css`, `app.js` and `data.js` (and this README if you like)
   - Click **Commit changes**

3. **Turn on GitHub Pages**
   - Click **Settings** (top of the repository) → **Pages** (left menu)
   - Under *Build and deployment*: Source = **Deploy from a branch**
   - Branch = **main**, folder = **/ (root)** → **Save**

4. **Wait 1–2 minutes**, then refresh the Pages settings page. It shows the link:
   `https://YOUR-USERNAME.github.io/sushi-solver/`
   Open it on your phone to check, then send the link to Teta. 🎁

### Good to know
- The page works without your laptop: GitHub hosts it, for free.
- Anyone with the link can open it (it is public), but it contains no personal data.
  Each person's settings are saved only in their own browser.
- To change something later, open the file on GitHub, click the ✏️ pencil, edit and **Commit changes**.
  The live page updates within a minute or two.
- To replace files with new versions: **Add file → Upload files**, drag in the new files
  (same names) and **Commit changes**. GitHub overwrites the old ones.

## Updating menus

Each restaurant in `data.js` has a list of items: `[name, price, composition]`.
The composition describes the pieces, for example `"Sn3 Gm8"` = 3 raw-salmon nigiri + 8 seared-salmon maki:

| Letter | Filling | | Letter | Style |
|---|---|---|---|---|
| S | raw salmon | | n | nigiri / gunkan |
| G | seared / grilled salmon | | m | maki / roll |
| T | tuna | | a | sashimi |
| P | shrimp | | | |
| C | crab / surimi | | add `d` | contains cream cheese |
| O | other seafood | | | |
| V | vegetarian | | | |
| X | mixed / not listed | | | |
