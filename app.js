const STORAGE = {
  pantry: "mesa-pantry-v1",
  favourites: "mesa-favourites-v1",
  shopping: "mesa-shopping-v1",
  staples: "mesa-staples-v1"
};
// Canned tuna is shelved with pantry goods but still required for fish dishes.
const needsMeatOrFish = item => item.category === "Meat & fish" || item.id === "tuna";
const STAPLES = new Set(["salt", "black-pepper", "olive-oil", "vegetable-oil", "water"]);
const INGREDIENT_ALIASES = {
  cheddar: "cheddar", tortillat: "tortilla", "keitetty kananmuna": "hard-boiled-egg",
  perunaa: "potato", perunoita: "potato", pottu: "potato", potut: "potato",
  munia: "egg", munaa: "egg", kananmunia: "egg", kananmunaa: "egg",
  sipulia: "onion", sipuleita: "onion", sipuleja: "onion", punasipulia: "red-onion",
  tomaattia: "tomato", tomaatteja: "tomato", tomaattimurskaa: "canned-tomato",
  kirsikkatomaatti: "cherry-tomato", kirsikkatomaatteja: "cherry-tomato",
  kanaa: "chicken", broileria: "chicken", kananfilee: "chicken", kanasuikaleet: "chicken",
  broilerifilee: "chicken", jauhelihaa: "beef-mince", naudanjauheliha: "beef-mince",
  "naudan jauhelihaa": "beef-mince", "kalkkunan jauhelihaa": "turkey-mince",
  lohta: "salmon", lohifile: "salmon", "kypsä lohi": "cooked-salmon", säilykelohi: "cooked-salmon",
  riisiä: "rice", "keitettyä riisiä": "cooked-rice", "kypsä riisi": "cooked-rice",
  "eilinen riisi": "cooked-rice", "kylmä riisi": "cooked-rice", "cooked rice": "cooked-rice",
  pastaa: "pasta", makaroni: "pasta", makaronia: "pasta", penne: "pasta", rigatoni: "pasta",
  maitoa: "milk", voita: "butter", kermaa: "cream", vehnäjauhoja: "flour", jauhoja: "flour",
  kaurahiutaleita: "rolled-oats", banaania: "banana", banaaneja: "banana", omenaa: "apple",
  porkkanaa: "carrot", porkkanoita: "carrot", kesäkurpitsaa: "zucchini", kesäkurpitsat: "zucchini",
  paprikaa: "bell-pepper", paprikat: "bell-pepper", valkosipulia: "garlic", pinaattia: "spinach",
  kikherneitä: "chickpea", linssejä: "red-lentils", kookosmaitoa: "coconut-milk",
  fetaa: "feta", kurkkua: "cucumber", avokadoa: "avocado", tonnikalaa: "tuna",
  sitruunaa: "lemon", öljyä: "vegetable-oil", oliiviöljyä: "olive-oil", suolaa: "salt",
  mustapippuria: "black-pepper", pippuri: "black-pepper", vettä: "water",
  kana: "chicken", broileri: "chicken", kanafilee: "chicken", kananrinta: "chicken",
  kananmunat: "egg", muna: "egg", munat: "egg", perunat: "potato", tomaatit: "tomato",
  sipulit: "onion", porkkanat: "carrot", valkosipuli: "garlic", valkosipulinkynnet: "garlic",
  jauheliha: "beef-mince", lohi: "salmon", katkaravut: "prawns", linssit: "red-lentils",
  sienet: "mushroom", herneet: "peas", jauhot: "flour", jogurtti: "natural-yoghurt",
  pesto: "pesto", basilika: "basil", inkivääri: "ginger", juustokumina: "cumin",
  oregano: "dried-oregano", lime: "lime", limetti: "lime", omenoita: "apple", omenat: "apple",
  banaanit: "banana", kikherne: "chickpea", öljy: "vegetable-oil", vesi: "water",
  tonnikala: "tuna", tortilla: "tortilla",
  tomatoes: "tomato", "cherry tomatoes": "cherry-tomato", "red onion": "red-onion", "red onions": "red-onion", onions: "onion",
  eggs: "egg", potatoes: "potato", "sweet potatoes": "sweet-potato", mushrooms: "mushroom",
  chickpeas: "chickpea", "black beans": "black-beans", "white beans": "white-beans",
  carrots: "carrot", apples: "apple", bananas: "banana", cucumbers: "cucumber",
  "green beans": "green-beans", prawns: "prawns", lemons: "lemon", limes: "lime",
  "bell peppers": "bell-pepper", "red peppers": "bell-pepper", "fresh spinach": "spinach",
  "spring onion": "spring-onion", scallions: "spring-onion", garlic: "garlic", "garlic cloves": "garlic",
  "bell pepper": "bell-pepper", peppers: "bell-pepper",
  capsicum: "bell-pepper", courgette: "zucchini", aubergine: "eggplant", cilantro: "coriander",
  "fresh cilantro": "coriander", "chilli": "chilli", chili: "chilli", "chilli flakes": "chilli-flakes",
  "ground beef": "beef-mince", mince: "beef-mince", "minced beef": "beef-mince", "chicken breast": "chicken",
  "chicken thighs": "chicken", "canned tomatoes": "canned-tomato", "tinned tomatoes": "canned-tomato",
  "passata": "passata", "parmesan cheese": "parmesan", "mozzarella cheese": "mozzarella",
  "plain flour": "flour", "all-purpose flour": "flour", "caster sugar": "sugar", "granulated sugar": "sugar",
  "black pepper": "black-pepper", "ground cumin": "cumin", "cumin seeds": "cumin"
};
const CATEGORY_LABELS = {
  "Fruit & vegetables": "Hedelmät ja vihannekset", "Meat & fish": "Liha ja kala",
  "Dairy & eggs": "Maitotuotteet ja kananmunat", Bakery: "Leivät ja leivonnaiset",
  Frozen: "Pakasteet", Pantry: "Kuiva-aineet ja säilykkeet", Other: "Muut"
};
const CATEGORY_NAMES = Object.keys(CATEGORY_LABELS);
const UNIT_LABELS = {tbsp: "rkl", tsp: "tl", leaves: "lehteä", loaf: "kpl", slices: "viipaletta", cans: "tlk", sheet: "levy"};
const pantryNames = new Map([["corn", "Maissi"], ["cheddar", "Cheddarjuusto"], ["tortilla", "Tortilla"], ["cooked-rice", "Keitetty riisi"], ["sugar", "Sokeri"], ["chicken", "Broileri"], ["water", "Vesi"], ["salmon", "Lohi"], ["butter", "Voi"], ["rice", "Riisi"], ["pasta", "Pasta"], ["spinach", "Pinaatti"], ["tuna", "Tonnikala"], ["banana", "Banaani"], ["prawns", "Katkaravut"]]);
const CATEGORY_ORDER = Object.fromEntries(CATEGORY_NAMES.map((name, i) => [name, i]));
const VISUALS = {
  pasta: ["#eee1c8", "🍝"], rice: ["#e6e5cf", "🍚"], chicken: ["#ead8bd", "🍗"], beef: ["#e8cfc0", "🥘"],
  fish: ["#d9e7e3", "🐟"], vegetarian: ["#dfe8d2", "🥗"], breakfast: ["#f1e0c3", "🍳"],
  soup: ["#e8ddc8", "🍲"], baking: ["#eddfce", "🥧"], dessert: ["#eadbe0", "🍮"], salad: ["#dfe9d5", "🥬"],
  bread: ["#eddabb", "🥖"], beans: ["#e8dfcb", "🫘"], default: ["#e8e5d7", "🍽️"]
};
let recipes = [];
let state = {
  pantry: readStorage(STORAGE.pantry, []),
  favourites: readStorage(STORAGE.favourites, []),
  shopping: readStorage(STORAGE.shopping, []),
  staples: readStorage(STORAGE.staples, true)
};
let selectedCategory = "";
let toastTimeout;

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
}
function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error);
    showToast("Tallennus epäonnistui. Tarkista laitteen vapaa tila.");
  }
}
function normalize(value) {
  const clean = value.trim().normalize("NFC").toLocaleLowerCase("fi").replace(/\s+/g, " ");
  return Object.hasOwn(INGREDIENT_ALIASES, clean) ? INGREDIENT_ALIASES[clean] : clean.replace(/[^\p{L}0-9 -]/gu, "").replace(/\s+/g, "-");
}
function pretty(value) {
  return value.replace(/-/g, " ").replace(/^./u, char => char.toLocaleUpperCase("fi"));
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2600);
}
function recipeVisual(recipe, detail = false) {
  const [color, emoji] = VISUALS[recipe.visual] || VISUALS.default;
  return `<div class="${detail ? "detail-visual" : "recipe-visual"}" style="--visual:${color}" aria-label="Kuvitus – ${escapeHTML(recipe.name)}"><span class="recipe-emoji" aria-hidden="true">${emoji}</span>${detail ? "" : `<span class="visual-label">${escapeHTML(recipe.cuisine)}</span>`}</div>`;
}
function isFavourite(id) { return state.favourites.includes(id); }
function recipeCard(recipe, match = null) {
  const fav = isFavourite(recipe.id);
  let badge = "";
  if (match) {
    const type = match.missing.length === 0 ? "ready" : match.missing.length <= 2 ? "almost" : "";
    const count = match.missing.length;
    const label = count ? `Puuttuu ${count} ${count === 1 ? "aines" : "ainesta"}` : "Kaikki ainekset kotona";
    badge = `<span class="match-badge ${type}">${label}</span>
      <div class="match-ingredients"><span><b>Kotona</b> ${ingredientList(match.pantryMatches)}</span>
      ${count ? `<span><b>Puuttuu</b> ${ingredientList(match.missing)}</span>` : ""}</div>`;
  }
  return `<article class="recipe-card" tabindex="0" role="group" data-recipe="${escapeHTML(recipe.id)}" aria-label="${escapeHTML(recipe.name)} – Avaa resepti Enter-näppäimellä">
    ${recipeVisual(recipe)}
    <button class="heart-button ${fav ? "favourited" : ""}" data-favourite="${escapeHTML(recipe.id)}" aria-label="${fav ? "Poista suosikeista" : "Lisää suosikkeihin"}" aria-pressed="${fav}">${fav ? "♥" : "♡"}</button>
    <div class="card-body">${badge}<div class="card-meta"><span class="cuisine-tag">${escapeHTML(recipe.cuisine)}</span><span>${recipe.totalMinutes} min · ${escapeHTML(recipe.difficulty)}</span></div>
    <h3 class="card-title">${escapeHTML(recipe.name)}</h3><p class="card-description">${escapeHTML(recipe.description)}</p>
    <div class="card-footer"><span>${escapeHTML(recipe.mealType.join(" · "))}</span><b>${recipe.tags.includes("Kasvisruoka") ? "Kasvisruoka" : "4 annosta"}</b></div></div></article>`;
}
function openRecipe(id, showMatch = false) {
  const recipe = recipes.find(item => item.id === id);
  if (!recipe) return;
  const match = showMatch ? matching(recipe) : null;
  const servings = 4;
  const ingredients = recipe.ingredients.map(item => renderIngredient(item, servings)).join("");
  const dialog = document.querySelector("#recipe-dialog");
  document.querySelector("#recipe-detail").innerHTML = `${recipeVisual(recipe, true)}<div class="detail-content">
    <p class="eyebrow">${escapeHTML(recipe.cuisine)} · ${escapeHTML(recipe.mealType.join(" / "))}</p><h2>${escapeHTML(recipe.name)}</h2>
    <p class="detail-description">${escapeHTML(recipe.description)}</p>
    <div class="detail-facts"><span>◷ ${recipe.totalMinutes} min</span><span>${escapeHTML(recipe.difficulty)}</span><span>${escapeHTML(recipe.cuisine)}</span>${recipe.tags.includes("Koko perheelle") ? "<span>Koko perheelle ✓</span>" : ""}</div>
    ${match ? `<div class="detail-match"><strong>${match.available.length}/${match.required.length} ainesta kotona</strong>
      <p><b>Omat ainekset</b> ${ingredientList(match.pantryMatches)}</p>
      ${match.assumed.length ? `<p><b>Oletuksena kotona</b> ${ingredientList(match.assumed)}</p>` : ""}
      <p><b>Puuttuu</b> ${ingredientList(match.missing) || "Ei mitään"}</p></div>` : ""}
    <div class="serving-control"><span>Annoksia</span><button data-serving="-1" aria-label="Vähennä annoksia">−</button><strong id="serving-number">${servings}</strong><button data-serving="1" aria-label="Lisää annoksia">+</button></div>
    <div class="detail-actions"><button class="button button-primary" data-add-recipe="${escapeHTML(id)}">Lisää ainekset ostoslistalle</button><button class="button button-outline" data-add-missing="${escapeHTML(id)}">Lisää vain puuttuvat</button><button class="button button-text" data-favourite="${escapeHTML(id)}">${isFavourite(id) ? "♥ Poista suosikeista" : "♡ Lisää suosikkeihin"}</button></div>
    <h3>Ainekset</h3><ul class="ingredient-list" id="detail-ingredients">${ingredients}</ul>
    <h3>Valmistus</h3><ol class="instruction-list">${recipe.instructions.map(step => `<li>${escapeHTML(step)}</li>`).join("")}</ol>
  </div>`;
  if (!dialog.open) dialog.showModal();
  dialog.dataset.recipe = id;
  dialog.dataset.showMatch = String(showMatch);
}
function formatQuantity(quantity, unit) {
  if (quantity === null || quantity === undefined || quantity === 0) return "";
  if (unit === "g" && quantity >= 1000) return `${formatQuantity(quantity / 1000, "kg")}`;
  if (unit === "ml" && quantity >= 1000) return `${formatQuantity(quantity / 1000, "l")}`;
  if (unit === "ml" && quantity >= 100) return formatQuantity(quantity / 100, "dl");
  if (unit === "tsp" && quantity >= 3) return `${formatQuantity(quantity / 3, "tbsp")}`;
  const rounded = Math.round(quantity * 100) / 100;
  const whole = Math.floor(rounded);
  const fraction = {0.25: "¼", 0.5: "½", 0.75: "¾"}[rounded - whole];
  const amount = fraction ? (whole || "") + fraction : rounded.toLocaleString("fi-FI");
  const label = rounded === 1 ? {leaves: "lehti", slices: "viipale"}[unit] : {sheet: "levyä"}[unit];
  return `${amount} ${label || UNIT_LABELS[unit] || unit}`.trim();
}
function renderIngredient(item, servings) {
  const quantity = formatQuantity(item.quantity == null ? null : item.quantity * servings / 4, item.unit || "kpl");
  return `<li>${escapeHTML(item.name)}${quantity ? ` <strong>${escapeHTML(quantity)}</strong>` : ""}${item.optional ? ` <span class="optional-label">(halutessasi)</span>` : ""}</li>`;
}
function ingredientList(items) {
  return escapeHTML(items.map(item => item.name.toLocaleLowerCase("fi")).join(", "));
}
function matching(recipe) {
  const pantry = new Set(state.pantry);
  const required = recipe.ingredients.filter(item => !item.optional);
  const pantryMatches = required.filter(item => pantry.has(item.id));
  const assumed = required.filter(item => !pantry.has(item.id) && state.staples && STAPLES.has(item.id));
  const missing = required.filter(item => !pantry.has(item.id) && !(state.staples && STAPLES.has(item.id)));
  // Assumed staples reduce the shopping list, but never improve relevance.
  const main = recipe.mainIngredients || required.map(item => item.id);
  const mainHits = main.filter(id => pantry.has(id)).length;
  const hits = pantryMatches.filter(item => !STAPLES.has(item.id)).length;
  const coverage = hits / Math.max(1, required.filter(item => !STAPLES.has(item.id)).length);
  return {required, pantryMatches, assumed, available: [...pantryMatches, ...assumed], missing, mainHits, hits, coverage};
}
function rankedMatches(limit, mustUse) {
  return recipes.map(recipe => ({recipe, match: matching(recipe)}))
    .filter(({match: m}) => m.hits > 0 && m.missing.length <= limit &&
      (m.mainHits > 0 || m.coverage >= 0.5) &&
      !m.missing.some(needsMeatOrFish) &&
      (!mustUse || m.pantryMatches.some(item => item.id === mustUse)))
    .sort(({recipe: a, match: x}, {recipe: b, match: y}) =>
      Number(y.missing.length === 0) - Number(x.missing.length === 0) ||
      y.coverage - x.coverage || y.mainHits - x.mainHits ||
      x.missing.length - y.missing.length || a.totalMinutes - b.totalMinutes);
}
function renderRecipeLists() {
  const query = document.querySelector("#recipe-search").value.trim().toLowerCase().replace(/\s+/g, " ");
  const words = query.normalize("NFC");
  const time = Number(document.querySelector("#time-filter").value) || Infinity;
  const difficulty = document.querySelector("#difficulty-filter").value;
  const cuisine = document.querySelector("#cuisine-filter").value;
  const meal = document.querySelector("#meal-filter").value;
  const family = document.querySelector("#family-filter").checked;
  const filtered = recipes.filter(recipe => {
    const searchable = `${recipe.name} ${recipe.description} ${recipe.cuisine} ${recipe.ingredients.map(item => {
      const aliases = Object.entries(INGREDIENT_ALIASES).filter(([,id]) => id === item.id).map(([alias]) => alias).join(" ");
      return `${item.name} ${item.id} ${item.id.replace(/-/g," ")} ${aliases}`;
    }).join(" ")}`.toLowerCase();
    return (!words || searchable.includes(words)) && (!selectedCategory || recipe.tags.includes(selectedCategory) || recipe.cuisine === selectedCategory) &&
      recipe.totalMinutes <= time && (!difficulty || recipe.difficulty === difficulty) && (!cuisine || recipe.cuisine === cuisine) &&
      (!meal || recipe.mealType.includes(meal)) && (!family || recipe.tags.includes("Koko perheelle"));
  });
  document.querySelector("#recipe-grid").innerHTML = filtered.map(recipe => recipeCard(recipe)).join("");
  document.querySelector("#home-empty").classList.toggle("hidden", filtered.length > 0);
  document.querySelector("#recipe-result-count").textContent = query || selectedCategory || time !== Infinity || difficulty || cuisine || meal || family ? `${filtered.length} ${filtered.length === 1 ? "resepti" : "reseptiä"}` : `${recipes.length} reseptiä`;
  renderMatches();
  renderFavourites();
}
function renderMatches() {
  const grid = document.querySelector("#match-grid");
  const empty = document.querySelector("#kitchen-empty");
  const limit = document.querySelector("#missing-limit").value;
  const mustUse = document.querySelector("#must-use").value;
  const filtered = limit !== "all" || mustUse;
  const ranked = state.pantry.length ? rankedMatches(limit === "all" ? Infinity : Number(limit), mustUse) : [];
  document.querySelector("#match-filters").hidden = !state.pantry.length;
  document.querySelector("#reset-matches").disabled = !filtered;
  document.querySelector("#match-count").textContent = state.pantry.length
    ? `${ranked.length} ${ranked.length === 1 ? "resepti" : "reseptiä"} · ${ranked.filter(({match}) => !match.missing.length).length} ilman kauppareissua` : "";
  grid.innerHTML = ranked.map(({recipe, match}) => recipeCard(recipe, match)).join("");
  empty.classList.toggle("hidden", ranked.length > 0);
  if (ranked.length) return;
  const [heading, hint] = !state.pantry.length
    ? ["Aloita valitsemalla ainekset", "Lisää muutama aines, niin näet sopivat reseptit tässä."]
    : filtered ? ["Näillä rajauksilla ei löytynyt reseptejä", "Poista rajaukset tai lisää kaapista löytyviä aineksia."]
    : ["Lisää vielä jokin pääraaka-aine", "Kokeile esimerkiksi perunaa, kananmunaa tai broileria. Pelkät perusmausteet eivät riitä hakuun."];
  empty.querySelector("h3").textContent = heading;
  empty.querySelector("p").textContent = hint;
}
function renderFavourites() {
  const list = recipes.filter(recipe => isFavourite(recipe.id));
  document.querySelector("#favourites-grid").innerHTML = list.map(recipe => recipeCard(recipe)).join("");
  document.querySelector("#favourites-empty").classList.toggle("hidden", list.length > 0);
}
function renderPantry() {
  document.querySelector("#selected-ingredients").innerHTML = state.pantry.map(id => `<span class="ingredient-tag">${escapeHTML(ingredientName(id))}<button data-remove-ingredient="${escapeHTML(id)}" aria-label="Poista – ${escapeHTML(ingredientName(id))}">×</button></span>`).join("");
  const select = document.querySelector("#must-use");
  const previous = select.value;
  select.innerHTML = '<option value="">Mitä tahansa ainesta</option>' + state.pantry
    .map(id => `<option value="${escapeHTML(id)}">${escapeHTML(ingredientName(id))}</option>`).join("");
  select.value = state.pantry.includes(previous) ? previous : "";
  if (!state.pantry.length) document.querySelector("#missing-limit").value = "all";
  document.querySelector("#pantry-staples").checked = state.staples;
  renderMatches();
}
function ingredientName(id) {
  return pantryNames.get(id) || pretty(id);
}
function pantryParts(value) {
  return value.split(/[,;\n]/).flatMap(part =>
    pantryNames.has(normalize(part)) ? [part] : part.split(/\s+ja\s+/iu)
  ).map(part => part.trim()).filter(Boolean);
}
function addPantryIngredient(value) {
  const input = document.querySelector("#ingredient-search");
  const unknown = [];
  const before = state.pantry.length;
  for (const part of pantryParts(value)) {
    const id = normalize(part);
    if (!pantryNames.has(id)) unknown.push(part);
    else if (!state.pantry.includes(id)) state.pantry.push(id);
  }
  const changed = state.pantry.length !== before;
  document.querySelector("#ingredient-feedback").textContent = unknown.length
    ? `Tarkista kirjoitusasu tai valitse ehdotuksista – ${unknown.join(", ")}`
    : !changed && value.trim() ? "Aines on jo valittu." : "";
  input.value = unknown.join(", ");
  showSuggestions();
  if (changed) {
    persist(STORAGE.pantry, state.pantry);
    renderPantry();
  }
}
function categoriesFor(category) { return CATEGORY_ORDER[category] === undefined ? "Other" : category; }
function unitBase(unit) {
  const raw = unit.trim().toLowerCase();
  const normalized = {rkl: "tbsp", tl: "tsp", kpl: "", tlk: "cans"}[raw] ?? raw;
  if (normalized === "dl") return {unit:"ml", multiplier:100, family:"volume"};
  if (normalized === "kg") return {unit:"g", multiplier:1000, family:"weight"};
  if (normalized === "g") return {unit:"g", multiplier:1, family:"weight"};
  if (normalized === "l") return {unit:"ml", multiplier:1000, family:"volume"};
  if (normalized === "ml") return {unit:"ml", multiplier:1, family:"volume"};
  if (normalized === "tbsp") return {unit:"tsp", multiplier:3, family:"spoon"};
  if (normalized === "tsp") return {unit:"tsp", multiplier:1, family:"spoon"};
  return {unit:normalized, multiplier:1, family:normalized || "count"};
}
function addShoppingItem(item, recipeName = "") {
  const id = item.id || normalize(item.name);
  const newItem = {id, name:item.name || pretty(id), quantity:item.quantity ?? null, unit:item.unit || "", category:categoriesFor(item.category), purchased:false, source:recipeName};
  if (newItem.quantity !== null) {
    const newBase = unitBase(newItem.unit);
    const duplicate = state.shopping.find(existing => {
      const oldBase = unitBase(existing.unit);
      return !existing.purchased && existing.id === id && existing.quantity !== null &&
        oldBase.family === newBase.family;
    });
    if (duplicate) {
      const oldBase = unitBase(duplicate.unit);
      duplicate.quantity = (Number(duplicate.quantity) || 0) * oldBase.multiplier + Number(newItem.quantity) * newBase.multiplier;
      duplicate.unit = oldBase.unit;
      duplicate.source = [duplicate.source, recipeName].filter(Boolean).join(", ");
      persist(STORAGE.shopping, state.shopping);
      return;
    }
  } else if (state.shopping.some(existing => !existing.purchased && existing.id === id && existing.quantity == null)) return;
  state.shopping.push({...newItem, key:`${Date.now()}-${Math.random().toString(36).slice(2,7)}`});
  persist(STORAGE.shopping, state.shopping);
}
function addRecipeToShopping(id, missingOnly) {
  const recipe = recipes.find(item => item.id === id);
  if (!recipe) return;
  const {missing, required} = matching(recipe);
  const ingredients = missingOnly ? missing : required;
  if (!ingredients.length) {
    showToast(missingOnly ? "Kaikki ainekset löytyvät jo kotoa!" : "Ei lisättäviä aineksia.");
    return;
  }
  const servings = Number(document.querySelector("#serving-number")?.textContent) || 4;
  ingredients.forEach(item => addShoppingItem({...item, quantity:item.quantity == null ? null : item.quantity * servings / 4}, recipe.name));
  renderShopping();
  showToast(`${missingOnly ? "Puuttuvat ainekset" : "Ainekset"} lisätty ostoslistalle.`);
}
function renderShopping() {
  const groups = document.querySelector("#shopping-groups");
  const items = state.shopping.slice().sort((a,b) => (CATEGORY_ORDER[a.category] ?? 9) - (CATEGORY_ORDER[b.category] ?? 9) || a.name.localeCompare(b.name, "fi"));
  const categories = [...new Set(items.map(item => item.category))];
  groups.innerHTML = categories.map(category => `<section class="shopping-group"><h2>${escapeHTML(CATEGORY_LABELS[category] || "Muut")}</h2>${items.filter(item => item.category === category).map(item => `
    <div class="shopping-item ${item.purchased ? "purchased" : ""}"><input type="checkbox" data-purchased="${escapeHTML(item.key)}" ${item.purchased ? "checked" : ""} aria-label="Merkitse ostetuksi – ${escapeHTML(item.name)}">
    <label for="${escapeHTML(item.key)}">${escapeHTML(item.name)}${item.source ? `<span class="item-source">${escapeHTML(item.source)}</span>` : ""}</label>
    <span class="item-quantity"><span class="item-amount">${item.quantity != null ? escapeHTML(formatQuantity(Number(item.quantity), "")) : ""}</span><input type="text" placeholder="Yksikkö" value="${escapeHTML(UNIT_LABELS[item.unit] || item.unit)}" data-edit-unit="${escapeHTML(item.key)}" aria-label="Yksikkö – ${escapeHTML(item.name)}"></span>
    <button class="item-delete" data-delete-item="${escapeHTML(item.key)}" aria-label="Poista – ${escapeHTML(item.name)}">×</button></div>`).join("")}</section>`).join("");
  groups.querySelectorAll("[data-purchased]").forEach(box => box.id = box.dataset.purchased);
  document.querySelector("#shopping-empty").classList.toggle("hidden", items.length > 0);
  const count = items.filter(item => !item.purchased).length;
  document.querySelector("#shopping-count").textContent = count;
  document.querySelector("#bottom-shopping-count").textContent = count;
}
function switchPage(page) {
  document.querySelectorAll(".page").forEach(section => section.classList.toggle("active", section.id === `page-${page}`));
  document.querySelectorAll("[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  if (page === "shopping") renderShopping();
  window.scrollTo({top:0, behavior:"smooth"});
}
function copyShoppingList() {
  const items = state.shopping.filter(item => !item.purchased);
  if (!items.length) { showToast("Listalla ei ole ostettavaa."); return; }
  const text = ["À table! – Ostoslista", ...CATEGORY_NAMES.map(category => {
    const categoryItems = items.filter(item => item.category === category);
    return categoryItems.length ? `\n${CATEGORY_LABELS[category]}\n${categoryItems.map(item => `☐ ${item.name}${item.quantity != null ? ` – ${formatQuantity(Number(item.quantity), item.unit)}` : item.unit ? ` – ${item.unit}` : ""}`).join("\n")}` : "";
  }).filter(Boolean)].join("\n");
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast("Ostoslista kopioitu.")).catch(error => {
      console.error("Could not copy shopping list.", error);
      fallbackCopy(text);
    });
  } else fallbackCopy(text);
}
function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed"; textarea.style.opacity = "0";
  document.body.append(textarea); textarea.select();
  try { document.execCommand("copy"); showToast("Ostoslista kopioitu."); }
  catch (error) { console.error("Could not copy shopping list.", error); showToast("Tämä selain ei tue kopiointia."); }
  textarea.remove();
}
function showSuggestions() {
  const input = document.querySelector("#ingredient-search");
  const list = document.querySelector("#ingredient-suggestions");
  const query = /[,;]\s*$/.test(input.value) ? "" :
    (pantryParts(input.value).pop() || "").normalize("NFC").toLocaleLowerCase("fi");
  if (!query) { list.classList.remove("visible"); return; }
  const exact = normalize(query);
  const aliases = Object.entries(INGREDIENT_ALIASES);
  const matches = [...pantryNames].filter(([id, name]) =>
    !state.pantry.includes(id) && (id === exact || name.toLocaleLowerCase("fi").includes(query) ||
      aliases.some(([alias, target]) => target === id && alias.includes(query)))
  ).sort(([a], [b]) => Number(b === exact) - Number(a === exact)).slice(0, 8);
  list.innerHTML = matches.map(([id,name]) => `<li role="option"><button type="button" data-suggestion="${escapeHTML(id)}">${escapeHTML(name)}</button></li>`).join("");
  list.classList.toggle("visible", matches.length > 0);
}
// Match previously saved recipe items without translating free-form shopping notes.
function localizeShoppingList() {
  const oldTitles = {
    "Lemon & oregano chicken traybake": "lemon-chicken-traybake",
    "Argentine beef empanadas": "beef-empanadas",
    "Tomato & basil weeknight pasta": "tomato-basil-pasta",
    "Spinach & ricotta lasagne": "spinach-ricotta-lasagne",
    "Chicken fajita rice bowls": "chicken-fajita-bowls",
    "Red lentil & coconut curry": "lentil-coconut-curry",
    "One-pot creamy mushroom orzo": "creamy-mushroom-orzo",
    "Herby baked salmon & green beans": "baked-salmon-herbs",
    "Cosy Argentine locro": "argentine-locro",
    "Spanish-style potato tortilla": "potato-tortilla",
    "Beef with quick chimichurri": "beef-chimichurri",
    "Greek chickpea & feta salad": "chickpea-greek-salad",
    "Egg & vegetable fried rice": "fried-rice-egg-veg",
    "Creamy chicken pesto pasta": "creamy-chicken-pesto",
    "Black bean & avocado tacos": "black-bean-tacos",
    "Pumpkin & sage risotto": "pumpkin-sage-risotto",
    "Beef & potato family stew": "beef-and-potato-stew",
    "Lemon garlic prawns with couscous": "lemon-garlic-prawns",
    "Garden vegetable minestrone": "vegetable-minestrone",
    "Milanesa a la napolitana": "milanesa-napolitana",
    "Tomato & pepper shakshuka": "shakshuka",
    "Banana oat pancakes": "banana-oat-pancakes",
    "Tuna & white bean salad": "tuna-white-bean-salad",
    "Pesto & roasted vegetable flatbreads": "pesto-vegetable-flatbreads",
    "Ginger chicken noodle soup": "chicken-noodle-soup",
    "Beef & rice stuffed zucchini": "stuffed-courgettes",
    "Quick coconut prawn curry": "quick-prawn-curry",
    "Cauliflower cheese with crispy crumbs": "cauliflower-cheese",
    "Mushroom & spinach quesadillas": "mushroom-spinach-quesadillas",
    "Chorizo & white bean skillet": "chorizo-white-bean-skillet",
    "Roasted vegetable couscous": "roasted-vegetable-couscous",
    "Crispy chicken milanese": "chicken-milanese",
    "Pasta alla Norma": "pasta-alla-norma",
    "Baked white fish & potatoes": "baked-fish-potato",
    "Spinach & feta filo pie": "spinach-feta-pie",
    "Slow-simmered family bolognese": "beef-bolognese",
    "One-pan chicken & rice": "chicken-arroz",
    "Crispy zucchini fritters": "zucchini-fritters",
    "Easy chicken satay noodles": "chicken-satay-noodles",
    "Tomato & red lentil soup": "tomato-lentil-soup",
    "Baked tomato & mozzarella gnocchi": "baked-gnocchi-tomato",
    "Avocado & soft eggs on toast": "avocado-egg-toast",
    "Warm apple & cinnamon crumble": "apple-crumble",
    "Caprese chicken skillet": "caprese-chicken",
    "Salmon & potato fishcakes": "salmon-fishcakes",
    "Kitchen-sink vegetable frittata": "vegetable-frittata",
    "Chickpea, tomato & spinach stew": "chickpea-spinach-stew",
    "Pork, apple & sweet potato traybake": "pork-apple-traybake",
    "Lemony orzo with peas & Parmesan": "lemony-orzo-peas",
    "Sweetcorn humita casserole": "argentine-humita",
    "Greek chicken pitas with tzatziki": "greek-chicken-pitas",
    "Creamy tomato pasta": "pasta-alla-vodka-style",
    "Baked beef meatballs in tomato sauce": "baked-meatballs",
    "Carrot & ginger soup": "carrot-ginger-soup",
    "Argentine chicken pie": "argentine-chicken-pie",
    "Roasted squash & quinoa salad": "quinoa-roast-squash-salad",
    "Crispy fish tacos with lime slaw": "fish-tacos",
    "Baked berry breakfast oats": "baked-oats-berries",
    "Aubergine parmigiana": "eggplant-parmigiana",
    "Gingery beef & broccoli stir-fry": "beef-stir-fry-broccoli",
    "Sweet potato & black bean chilli": "sweet-potato-black-bean-chilli",
    "Lemony chicken couscous bowls": "lemony-chicken-couscous",
    "Spinach & ricotta stuffed shells": "spinach-ricotta-stuffed-shells",
    "Tuna & sweetcorn pasta bake": "tuna-pasta-bake",
    "Warm roast chicken & avocado salad": "roast-chicken-salad",
    "One-bowl banana chocolate muffins": "chocolate-banana-muffins",
    "Ratatouille with baked eggs": "ratatouille-eggs",
    "Homemade beef burgers": "beef-burger-night",
    "Lemony chickpea pasta": "lemon-chickpea-pasta",
    "Turkey meatball & vegetable soup": "turkey-meatball-soup",
    "Easy chocolate mousse pots": "chocolate-mousse"
  };
  const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
  for (const item of state.shopping) {
    if (!item.source) continue;
    for (const [title, id] of Object.entries(oldTitles)) {
      const recipe = byId.get(id);
      if (!recipe || !item.source.includes(title)) continue;
      const ingredient = recipe.ingredients.find(entry => entry.id === item.id ||
        (entry.id === "cooked-rice" && item.id === "rice") ||
        (entry.id === "cooked-salmon" && item.id === "salmon") ||
        (entry.id === "brown-sugar" && item.id === "sugar") ||
        (entry.id === "tortilla" && item.id === "taco-shell") ||
        (entry.id === "red-onion" && item.name === "Red onion") ||
        (entry.id === "dried-oregano" && item.id === "oregano") ||
        (entry.id === "smoked-paprika" && item.name === "Smoked paprika"));
      if (ingredient) {
        item.name = ingredient.name;
        item.id = ingredient.id;
      }
      item.source = item.source.replaceAll(title, recipe.name);
    }
  }
}
async function init() {
  try {
    const response = await fetch("./recipes.json");
    if (!response.ok) throw new Error(`Recipe file returned ${response.status}`);
    recipes = await response.json();
    if (!Array.isArray(recipes) || !recipes.length) throw new Error("Recipe collection is empty or invalid.");
  } catch (error) {
    console.error("Unable to load the recipe collection.", error);
    document.querySelector("#recipe-grid").innerHTML = `<div class="empty-state"><h3>Reseptien lataaminen epäonnistui</h3><p>Tarkista verkkoyhteys ja lataa sivu uudelleen. Jos avasit HTML-tiedoston suoraan, käynnistä paikallinen verkkopalvelin README-tiedoston ohjeen mukaan.</p></div>`;
    return;
  }
  for (const {ingredients} of recipes) {
    for (const {id, name} of ingredients) {
      INGREDIENT_ALIASES[name.toLocaleLowerCase("fi")] ??= id;
      if (!pantryNames.has(id)) pantryNames.set(id, name);
    }
  }
  for (const [id, name] of pantryNames) INGREDIENT_ALIASES[name.toLocaleLowerCase("fi")] ??= id;
  state.pantry = [...new Set(state.pantry.map(id => {
    if (id === "taco-shell") return "tortilla";
    if (pantryNames.has(id)) return id;
    const resolved = normalize(pretty(id));
    return pantryNames.has(resolved) ? resolved : id;
  }))];
  localizeShoppingList();
  const cuisineFilter = document.querySelector("#cuisine-filter");
  [...new Set(recipes.map(recipe => recipe.cuisine))].sort((a, b) => a.localeCompare(b, "fi")).forEach(cuisine => cuisineFilter.add(new Option(cuisine,cuisine)));
  renderRecipeLists(); renderPantry(); renderShopping();
  setupEvents();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(error => console.error("Service worker registration failed.", error));
  }
}
function setupEvents() {
  const fridgeShell = document.querySelector("#fridge-shell");
  const fridgeDoor = document.querySelector("#fridge-door");
  const fridgeInterior = document.querySelector("#fridge-interior");
  const fridgeClose = document.querySelector("#fridge-close");
  const setFridgeOpen = open => {
    fridgeShell.classList.toggle("is-open", open);
    fridgeDoor.setAttribute("aria-expanded", String(open));
    fridgeDoor.setAttribute("aria-label", open ? "Sulje jääkaappi" : "Avaa jääkaappi");
    fridgeInterior.setAttribute("aria-hidden", String(!open));
    if (!open && document.activeElement === fridgeClose) fridgeDoor.focus();
  };
  const toggleFridge = () => setFridgeOpen(fridgeDoor.getAttribute("aria-expanded") !== "true");
  fridgeDoor.addEventListener("click", toggleFridge);
  fridgeDoor.addEventListener("keydown", event => {
    if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    toggleFridge();
  });
  fridgeClose.addEventListener("click", () => setFridgeOpen(false));
  document.querySelector("#brand-home").addEventListener("click",event => {
    event.preventDefault();
    switchPage("home");
  });
  document.body.addEventListener("click", event => {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) { switchPage(pageButton.dataset.page); return; }
    const favButton = event.target.closest("[data-favourite]");
    if (favButton) {
      event.stopPropagation();
      const id = favButton.dataset.favourite;
      state.favourites = isFavourite(id) ? state.favourites.filter(value => value !== id) : [...state.favourites, id];
      persist(STORAGE.favourites, state.favourites);
      renderRecipeLists();
      if (document.querySelector("#recipe-dialog").open) {
        const recipe = recipes.find(item => item.id === id);
        if (recipe) openRecipe(id,document.querySelector("#recipe-dialog").dataset.showMatch === "true");
      }
      showToast(isFavourite(id) ? "Resepti lisätty suosikkeihin." : "Resepti poistettu suosikeista.");
      return;
    }
    const card = event.target.closest(".recipe-card[data-recipe]");
    if (card) { openRecipe(card.dataset.recipe,Boolean(card.closest("#match-grid"))); return; }
    const add = event.target.closest("[data-ingredient]");
    if (add) {
      addPantryIngredient([ingredientInput.value, add.dataset.ingredient].filter(Boolean).join(", "));
      return;
    }
    const remove = event.target.closest("[data-remove-ingredient]");
    if (remove) {
      state.pantry = state.pantry.filter(id => id !== remove.dataset.removeIngredient);
      persist(STORAGE.pantry, state.pantry); renderPantry(); return;
    }
    const suggestion = event.target.closest("[data-suggestion]");
    if (suggestion) {
      const parts = pantryParts(ingredientInput.value);
      parts.pop();
      parts.push(ingredientName(suggestion.dataset.suggestion));
      addPantryIngredient(parts.join(", "));
      ingredientInput.focus();
      return;
    }
    const deleteItem = event.target.closest("[data-delete-item]");
    if (deleteItem) {
      state.shopping = state.shopping.filter(item => item.key !== deleteItem.dataset.deleteItem);
      persist(STORAGE.shopping,state.shopping); renderShopping(); return;
    }
    const addAll = event.target.closest("[data-add-recipe]");
    if (addAll) { addRecipeToShopping(addAll.dataset.addRecipe,false); return; }
    const addMissing = event.target.closest("[data-add-missing]");
    if (addMissing) { addRecipeToShopping(addMissing.dataset.addMissing,true); return; }
    const serving = event.target.closest("[data-serving]");
    if (serving) {
      const number = document.querySelector("#serving-number");
      number.textContent = Math.max(1,Math.min(12,Number(number.textContent) + Number(serving.dataset.serving)));
      const recipe = recipes.find(item => item.id === document.querySelector("#recipe-dialog").dataset.recipe);
      document.querySelector("#detail-ingredients").innerHTML = recipe.ingredients.map(item => renderIngredient(item,Number(number.textContent))).join("");
    }
  });
  document.body.addEventListener("keydown",event => {
    const card = event.target.closest(".recipe-card[data-recipe]");
    if (!card || event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    openRecipe(card.dataset.recipe,Boolean(card.closest("#match-grid")));
  });
  document.querySelectorAll(".category-chip").forEach(button => button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    document.querySelectorAll(".category-chip").forEach(chip => chip.classList.toggle("selected",chip === button));
    renderRecipeLists();
  }));
  ["recipe-search","cuisine-filter","time-filter","difficulty-filter","meal-filter","family-filter"].forEach(id => document.querySelector(`#${id}`).addEventListener(id === "recipe-search" ? "input" : "change",renderRecipeLists));
  document.querySelector("#clear-filters").addEventListener("click", () => {
    document.querySelector("#recipe-search").value = "";
    ["cuisine-filter","time-filter","difficulty-filter","meal-filter"].forEach(id => document.querySelector(`#${id}`).value = "");
    document.querySelector("#family-filter").checked = false; selectedCategory = "";
    document.querySelectorAll(".category-chip").forEach(chip => chip.classList.toggle("selected",!chip.dataset.category));
    renderRecipeLists();
  });
  document.querySelector("#surprise-button").addEventListener("click", () => {
    if (recipes.length) openRecipe(recipes[Math.floor(Math.random()*recipes.length)].id);
  });
  const ingredientInput = document.querySelector("#ingredient-search");
  for (const id of ["missing-limit", "must-use"]) document.querySelector("#" + id).addEventListener("change", renderMatches);
  document.querySelector("#reset-matches").addEventListener("click", () => {
    document.querySelector("#missing-limit").value = "all";
    document.querySelector("#must-use").value = "";
    renderMatches();
  });
  ingredientInput.addEventListener("input", () => {
    document.querySelector("#ingredient-feedback").textContent = "";
    showSuggestions();
  });
  ingredientInput.addEventListener("keydown",event => {
    if (event.key === "Enter") {
      event.preventDefault();
      addPantryIngredient(ingredientInput.value);
    }
    if (event.key === "Escape") document.querySelector("#ingredient-suggestions").classList.remove("visible");
  });
  document.querySelector("#add-ingredient").addEventListener("click",() => addPantryIngredient(ingredientInput.value));
  document.querySelector("#clear-pantry").addEventListener("click",() => {
    ingredientInput.value = "";
    document.querySelector("#ingredient-feedback").textContent = "";
    showSuggestions();
    state.pantry = []; persist(STORAGE.pantry,state.pantry); renderPantry(); showToast("Ainesvalinnat poistettu.");
  });
  document.querySelector("#pantry-staples").addEventListener("change",event => {
    state.staples = event.target.checked; persist(STORAGE.staples,state.staples); renderMatches();
  });
  document.querySelector("#manual-item-form").addEventListener("submit",event => {
    event.preventDefault();
    const name = document.querySelector("#manual-item").value.trim();
    if (!name) return;
    const unit = document.querySelector("#manual-unit").value.trim();
    const known = recipes.flatMap(recipe => recipe.ingredients).find(item => item.id === normalize(name));
    addShoppingItem({id:normalize(name),name:known ? ingredientName(known.id) : name,quantity:null,unit,category:known?.category || "Other"});
    event.target.reset(); renderShopping(); showToast(`Lisätty ostoslistalle – ${name}`);
  });
  document.querySelector("#shopping-groups").addEventListener("change",event => {
    const unitKey = event.target.dataset.editUnit;
    if (unitKey) {
      const key = unitKey;
      const item = state.shopping.find(entry => entry.key === key);
      if (item) {
        item.unit = event.target.value.trim();
        persist(STORAGE.shopping,state.shopping);
        renderShopping();
      }
      return;
    }
    const key = event.target.dataset.purchased;
    if (!key) return;
    const item = state.shopping.find(entry => entry.key === key);
    if (item) { item.purchased = event.target.checked; persist(STORAGE.shopping,state.shopping); renderShopping(); }
  });
  document.querySelector("#copy-list").addEventListener("click",copyShoppingList);
  document.querySelector("#clear-purchased").addEventListener("click",() => {
    const count = state.shopping.filter(item => item.purchased).length;
    if (!count) { showToast("Yhtään tuotetta ei ole merkitty ostetuksi."); return; }
    state.shopping = state.shopping.filter(item => !item.purchased); persist(STORAGE.shopping,state.shopping); renderShopping(); showToast("Ostetut tuotteet poistettu.");
  });
  document.querySelector("#clear-list").addEventListener("click",() => {
    if (!state.shopping.length) return;
    if (!window.confirm("Haluatko varmasti tyhjentää koko ostoslistan?")) return;
    state.shopping = []; persist(STORAGE.shopping,state.shopping); renderShopping(); showToast("Ostoslista tyhjennetty.");
  });
  document.querySelector("#close-dialog").addEventListener("click",() => document.querySelector("#recipe-dialog").close());
  document.querySelector("#recipe-dialog").addEventListener("click",event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  });
  document.querySelector("#mobile-search-trigger").addEventListener("click",() => {
    switchPage("home"); document.querySelector("#recipe-search").focus();
    document.querySelector("#recipe-search").scrollIntoView({behavior:"smooth",block:"center"});
  });
  document.addEventListener("keydown",event => {
    if (event.key === "/" && !["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)) {
      event.preventDefault(); switchPage("home"); document.querySelector("#recipe-search").focus();
    }
  });
}
init();
