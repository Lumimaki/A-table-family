# À table!

A small, offline-friendly family recipe book and kitchen companion. Everything runs in the browser; recipes are bundled in `recipes.json`, and your favourites, kitchen ingredients, shopping list and pantry-staples preference stay in local browser storage.

## Run locally

The app uses `fetch()` for the recipe file, so open it through a local web server rather than directly as a `file://` URL. From this folder, run either:

```sh
python3 -m http.server 8001
```

Then visit [http://localhost:8001](http://localhost:8001). You can also use any simple static-file server. The service worker requires localhost or HTTPS.

## Publish with GitHub Pages

1. Put these files in the root of a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the branch and `/ (root)` folder, then save.
4. Open the published Pages URL. Relative asset paths support publishing from a project subpath.

No build step, server, secrets, or paid service is needed.

## Install on a phone

- **iPhone / iPad:** open the HTTPS site in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open the HTTPS site in Chrome and choose **Install app** or **Add to Home screen** from the menu.

The first successful visit caches the app shell and recipes for offline use. Browser storage is local to that browser/device; it is not synchronised between family members.

## Add recipes

Edit `recipes.json` and add a recipe object to the top-level array. Use a unique `id`, integer `totalMinutes`, `difficulty` (`Helppo` or `Keskivaikea`), `cuisine`, `mealType` and `tags` for filters. Set `mainIngredients` to the IDs of the defining ingredients of the dish, drawn from its required ingredients. Ingredients have a stable `id`, display `name`, metric `quantity` and `unit`, supermarket `category`, and optional `optional: true`. Use identifiers consistently (for example `tomato`, `olive-oil`, `chicken`). `instructions` is an array of complete steps. Optional ingredient matches are excluded from missing-ingredient counts and from the shopping-list “missing” action.

Ingredient matching checks presence, not quantities. Familiar names and aliases are normalised by `app.js`; if you introduce a synonym, add it to `INGREDIENT_ALIASES`. Visuals use the built-in illustration fallback selected by `visual`; no remote food photography is required.

## Kitchen search

Enter ingredients separated by commas, semicolons or the Finnish word “ja”. Unknown terms stay in the input for correction. Matches require a main ingredient or at least half of the required non-staples, plus any meat or fish in the recipe. Optional ingredients and assumed staples never increase relevance. Complete matches come first, then results are ordered by coverage, main ingredients matched, fewer missing items and cooking time. The shopping limit and required ingredient filters apply to this same set.

Run `node --test tests/pantry.test.cjs` to check the catalogue and search behaviour.

## Notes

- Shopping-list quantities are combined only when the ingredient and unit match exactly; incompatible units remain separate.
- Manually added shopping items can include a unit; recipe-added amounts and units remain visible on the list.
- The app has no analytics, account, API key, external font, or data service.
