const STORAGE = {
  pantry: "mesa-pantry-v1",
  favourites: "mesa-favourites-v1",
  shopping: "mesa-shopping-v1",
  staples: "mesa-staples-v1"
};
const STAPLES = new Set(["salt", "black-pepper", "olive-oil", "vegetable-oil", "water"]);
const INGREDIENT_ALIASES = {
  tomatoes: "tomato", "cherry tomatoes": "cherry-tomato", "red onion": "red-onion", "red onions": "red-onion", onions: "onion",
  eggs: "egg", potatoes: "potato", "sweet potatoes": "sweet-potato", mushrooms: "mushroom",
  chickpeas: "chickpea", "black beans": "black-beans", "white beans": "white-beans",
  carrots: "carrot", apples: "apple", bananas: "banana", cucumbers: "cucumber",
  "green beans": "green-beans", prawns: "prawns", lemons: "lemon", limes: "lime",
  "bell peppers": "bell-pepper", "red peppers": "bell-pepper", "fresh spinach": "spinach",
  "spring onion": "spring-onion", scallions: "spring-onion", garlic: "garlic", "garlic cloves": "garlic",
  potatoes: "potato", "sweet potatoes": "sweet-potato", "bell pepper": "bell-pepper", peppers: "bell-pepper",
  capsicum: "bell-pepper", courgette: "zucchini", aubergine: "eggplant", cilantro: "coriander",
  "fresh cilantro": "coriander", "chilli": "chilli", chili: "chilli", "chilli flakes": "chilli-flakes",
  "ground beef": "beef-mince", mince: "beef-mince", "minced beef": "beef-mince", "chicken breast": "chicken",
  "chicken thighs": "chicken", "canned tomatoes": "canned-tomato", "tinned tomatoes": "canned-tomato",
  "passata": "passata", "parmesan cheese": "parmesan", "mozzarella cheese": "mozzarella",
  "plain flour": "flour", "all-purpose flour": "flour", "caster sugar": "sugar", "granulated sugar": "sugar",
  "black pepper": "black-pepper", "ground cumin": "cumin", "cumin seeds": "cumin"
};
const CATEGORY_NAMES = ["Fruit & vegetables", "Meat & fish", "Dairy & eggs", "Bakery", "Frozen", "Pantry", "Other"];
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
    showToast("Couldn't save changes on this device. Check available storage.");
  }
}
function normalize(value) {
  const clean = value.trim().toLocaleLowerCase().replace(/\s+/g, " ");
  return INGREDIENT_ALIASES[clean] || clean.replace(/[^a-z0-9 -]/g, "").replace(/\s+/g, "-");
}
function pretty(value) {
  return value.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase());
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
  return `<div class="${detail ? "detail-visual" : "recipe-visual"}" style="--visual:${color}" aria-label="${escapeHTML(recipe.name)} illustration"><span class="recipe-emoji" aria-hidden="true">${emoji}</span>${detail ? "" : `<span class="visual-label">${escapeHTML(recipe.cuisine)}</span>`}</div>`;
}
function isFavourite(id) { return state.favourites.includes(id); }
function recipeCard(recipe, match = null) {
  const fav = isFavourite(recipe.id);
  let badge = "";
  if (match) {
    const type = match.missing.length === 0 ? "ready" : match.missing.length <= 2 ? "almost" : "";
    const label = match.missing.length === 0 ? "Ready to cook" : match.missing.length <= 2 ? `${match.missing.length} to get · Almost there` : `${match.missing.length} ingredients to get`;
    const have = match.available.slice(0,2).map(item => item.name).join(", ");
    const need = match.missing.slice(0,2).map(item => item.name).join(", ");
    const moreHave = match.available.length > 2 ? ` +${match.available.length - 2}` : "";
    const moreNeed = match.missing.length > 2 ? ` +${match.missing.length - 2}` : "";
    badge = `<span class="match-badge ${type}">${label} · ${match.percent}% match</span><p class="match-ingredients"><span><b>Have:</b> ${escapeHTML(have || "—")}${moreHave}</span><span><b>Need:</b> ${escapeHTML(need || "nothing")}${moreNeed}</span></p>`;
  }
  return `<article class="recipe-card" tabindex="0" role="group" data-recipe="${escapeHTML(recipe.id)}" aria-label="${escapeHTML(recipe.name)} recipe; press Enter to view">
    ${recipeVisual(recipe)}
    <button class="heart-button ${fav ? "favourited" : ""}" data-favourite="${escapeHTML(recipe.id)}" aria-label="${fav ? "Remove from" : "Add to"} favourites" aria-pressed="${fav}">${fav ? "♥" : "♡"}</button>
    <div class="card-body">${badge}<div class="card-meta"><span class="cuisine-tag">${escapeHTML(recipe.cuisine)}</span><span>${recipe.totalMinutes} min · ${escapeHTML(recipe.difficulty)}</span></div>
    <h3 class="card-title">${escapeHTML(recipe.name)}</h3><p class="card-description">${escapeHTML(recipe.description)}</p>
    <div class="card-footer"><span>${escapeHTML(recipe.mealType.join(" · "))}</span><b>${recipe.tags.includes("Vegetarian") ? "Vegetarian" : "Serves 4"}</b></div></div></article>`;
}
function openRecipe(id, showMatch = false) {
  const recipe = recipes.find(item => item.id === id);
  if (!recipe) return;
  const servings = 4;
  const ingredients = recipe.ingredients.map(item => renderIngredient(item, servings)).join("");
  const dialog = document.querySelector("#recipe-dialog");
  document.querySelector("#recipe-detail").innerHTML = `${recipeVisual(recipe, true)}<div class="detail-content">
    <p class="eyebrow">${escapeHTML(recipe.cuisine)} · ${escapeHTML(recipe.mealType.join(" / "))}</p><h2>${escapeHTML(recipe.name)}</h2>
    <p class="detail-description">${escapeHTML(recipe.description)}</p>
    <div class="detail-facts"><span>◷ ${recipe.totalMinutes} min</span><span>${escapeHTML(recipe.difficulty)}</span><span>${escapeHTML(recipe.cuisine)}</span><span>Family-friendly ${recipe.tags.includes("Family-friendly") ? "✓" : ""}</span></div>
    ${showMatch ? `<div class="detail-match"><strong>${matching(recipe).percent}% ingredient match</strong><p><b>You have:</b> ${escapeHTML(matching(recipe).available.map(item => item.name).join(", ") || "No required ingredients yet")}</p><p><b>Still needed:</b> ${escapeHTML(matching(recipe).missing.map(item => item.name).join(", ") || "Nothing — ready to cook!")}</p></div>` : ""}
    <div class="serving-control"><span>Servings</span><button data-serving="-1" aria-label="Fewer servings">−</button><strong id="serving-number">${servings}</strong><button data-serving="1" aria-label="More servings">+</button></div>
    <div class="detail-actions"><button class="button button-primary" data-add-recipe="${escapeHTML(id)}">Add all ingredients to list</button><button class="button button-outline" data-add-missing="${escapeHTML(id)}">Add missing to list</button><button class="button button-text" data-favourite="${escapeHTML(id)}">${isFavourite(id) ? "♥ Saved" : "♡ Save favourite"}</button></div>
    <h3>What you'll need</h3><ul class="ingredient-list" id="detail-ingredients">${ingredients}</ul>
    <h3>Let's make it</h3><ol class="instruction-list">${recipe.instructions.map(step => `<li>${escapeHTML(step)}</li>`).join("")}</ol>
  </div>`;
  if (!dialog.open) dialog.showModal();
  dialog.dataset.recipe = id;
  dialog.dataset.showMatch = String(showMatch);
}
function formatQuantity(quantity, unit) {
  if (quantity === null || quantity === undefined || quantity === 0) return "";
  if (unit === "g" && quantity >= 1000) return `${formatQuantity(quantity / 1000, "kg")}`;
  if (unit === "ml" && quantity >= 1000) return `${formatQuantity(quantity / 1000, "l")}`;
  if (unit === "tsp" && quantity >= 3) return `${formatQuantity(quantity / 3, "tbsp")}`;
  const rounded = Math.round(quantity * 100) / 100;
  const fraction = Math.abs(rounded % 1);
  if (fraction < .01) return `${Math.round(rounded)} ${unit}`.trim();
  const wholes = Math.floor(rounded);
  const fractionText = Math.abs(fraction - .25) < .02 ? "¼" : Math.abs(fraction - .5) < .02 ? "½" : Math.abs(fraction - .75) < .02 ? "¾" : rounded.toFixed(1);
  return `${wholes ? wholes + " " : ""}${fractionText}${unit ? " " + unit : ""}`.trim();
}
function renderIngredient(item, servings) {
  const quantity = formatQuantity(item.quantity == null ? null : item.quantity * servings / 4, item.unit);
  return `<li>${quantity ? `<strong>${escapeHTML(quantity)}</strong> ` : ""}${escapeHTML(item.name)}${item.optional ? ` <span class="optional-label">(optional)</span>` : ""}</li>`;
}
function matching(recipe) {
  const available = new Set(state.pantry);
  if (state.staples) STAPLES.forEach(item => available.add(item));
  const required = recipe.ingredients.filter(item => !item.optional);
  const missing = required.filter(item => !available.has(item.id));
  const matched = required.length - missing.length;
  return {
    missing,
    available: required.filter(item => available.has(item.id)),
    pantryMatches: required.filter(item => state.pantry.includes(item.id)),
    percent: required.length ? Math.round(matched / required.length * 100) : 100
  };
}
function renderRecipeLists() {
  const query = document.querySelector("#recipe-search").value.trim().toLowerCase().replace(/\s+/g, " ");
  const words = query;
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
      (!meal || recipe.mealType.includes(meal)) && (!family || recipe.tags.includes("Family-friendly"));
  });
  document.querySelector("#recipe-grid").innerHTML = filtered.map(recipe => recipeCard(recipe)).join("");
  document.querySelector("#home-empty").classList.toggle("hidden", filtered.length > 0);
  document.querySelector("#recipe-result-count").textContent = query || selectedCategory || time !== Infinity || difficulty || cuisine || meal || family ? `${filtered.length} ${filtered.length === 1 ? "lovely idea" : "lovely ideas"}` : "A few ideas to get you started";
  renderMatches();
  renderFavourites();
}
function renderMatches() {
  const grid = document.querySelector("#match-grid");
  const empty = document.querySelector("#kitchen-empty");
  if (state.pantry.length === 0) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");
  const ranked = recipes.map(recipe => ({recipe, match: matching(recipe)}))
    .filter(({match}) => match.pantryMatches.length > 0)
    .filter(({recipe, match}) => !recipe.ingredients.some(item =>
      !item.optional && item.category === "Meat & fish" && match.missing.includes(item)
    ))
    .sort((a, b) => a.match.missing.length - b.match.missing.length || b.match.percent - a.match.percent || a.recipe.totalMinutes - b.recipe.totalMinutes);
  grid.innerHTML = ranked.map(({recipe, match}) => recipeCard(recipe, match)).join("");
  if (ranked.length === 0) {
    empty.querySelector("h3").textContent = "Add a main ingredient to find a match";
    empty.querySelector("p").textContent = "Recipes with meat or fish only appear once you add that ingredient. Try adding a few more things you have.";
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
  }
}
function renderFavourites() {
  const list = recipes.filter(recipe => isFavourite(recipe.id));
  document.querySelector("#favourites-grid").innerHTML = list.map(recipe => recipeCard(recipe)).join("");
  document.querySelector("#favourites-empty").classList.toggle("hidden", list.length > 0);
}
function renderPantry() {
  document.querySelector("#selected-ingredients").innerHTML = state.pantry.map(id => `<span class="ingredient-tag">${escapeHTML(ingredientName(id))}<button data-remove-ingredient="${escapeHTML(id)}" aria-label="Remove ${escapeHTML(ingredientName(id))}">×</button></span>`).join("");
  document.querySelector("#pantry-staples").checked = state.staples;
  renderMatches();
}
function ingredientName(id) {
  const found = recipes.flatMap(recipe => recipe.ingredients).find(item => item.id === id);
  return found ? found.name : pretty(id);
}
function addPantryIngredient(value) {
  const id = normalize(value);
  if (!id || state.pantry.includes(id)) {
    if (id) showToast("That's already in your kitchen.");
    return;
  }
  state.pantry.push(id);
  persist(STORAGE.pantry, state.pantry);
  document.querySelector("#ingredient-search").value = "";
  document.querySelector("#ingredient-suggestions").classList.remove("visible");
  renderPantry();
}
function categoriesFor(category) { return CATEGORY_ORDER[category] === undefined ? "Other" : category; }
function unitBase(unit) {
  const normalized = unit.trim().toLowerCase();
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
  const ingredients = recipe.ingredients.filter(item => !item.optional && (!missingOnly || matching(recipe).missing.includes(item)));
  if (!ingredients.length) {
    showToast(missingOnly ? "You're all set — you have everything!" : "No ingredients to add.");
    return;
  }
  const servings = Number(document.querySelector("#serving-number")?.textContent) || 4;
  ingredients.forEach(item => addShoppingItem({...item, quantity:item.quantity == null ? null : item.quantity * servings / 4}, recipe.name));
  renderShopping();
  showToast(`${missingOnly ? "Missing ingredients" : "Ingredients"} added to your list.`);
}
function renderShopping() {
  const groups = document.querySelector("#shopping-groups");
  const items = state.shopping.slice().sort((a,b) => (CATEGORY_ORDER[a.category] ?? 9) - (CATEGORY_ORDER[b.category] ?? 9) || a.name.localeCompare(b.name));
  const categories = [...new Set(items.map(item => item.category))];
  groups.innerHTML = categories.map(category => `<section class="shopping-group"><h2>${escapeHTML(category)}</h2>${items.filter(item => item.category === category).map(item => `
    <div class="shopping-item ${item.purchased ? "purchased" : ""}"><input type="checkbox" data-purchased="${escapeHTML(item.key)}" ${item.purchased ? "checked" : ""} aria-label="Mark ${escapeHTML(item.name)} purchased">
    <label for="${escapeHTML(item.key)}">${escapeHTML(item.name)}${item.source ? `<span class="item-source">For ${escapeHTML(item.source)}</span>` : ""}</label>
    <span class="item-quantity"><span class="item-amount">${item.quantity != null ? escapeHTML(formatQuantity(Number(item.quantity), "")) : ""}</span><input type="text" placeholder="Unit" value="${escapeHTML(item.unit)}" data-edit-unit="${escapeHTML(item.key)}" aria-label="Unit for ${escapeHTML(item.name)}"></span>
    <button class="item-delete" data-delete-item="${escapeHTML(item.key)}" aria-label="Delete ${escapeHTML(item.name)}">×</button></div>`).join("")}</section>`).join("");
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
  if (!items.length) { showToast("Your list is empty — add something first."); return; }
  const text = ["À table! — shopping list", ...CATEGORY_NAMES.map(category => {
    const categoryItems = items.filter(item => item.category === category);
    return categoryItems.length ? `\n${category}\n${categoryItems.map(item => `☐ ${item.name}${item.quantity != null ? ` — ${formatQuantity(Number(item.quantity), item.unit)}` : ""}`).join("\n")}` : "";
  }).filter(Boolean)].join("\n");
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast("List copied — ready to share!")).catch(error => {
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
  try { document.execCommand("copy"); showToast("List copied — ready to share!"); }
  catch (error) { console.error("Could not copy shopping list.", error); showToast("Copy isn't available in this browser."); }
  textarea.remove();
}
function showSuggestions() {
  const input = document.querySelector("#ingredient-search");
  const list = document.querySelector("#ingredient-suggestions");
  const query = normalize(input.value).replace(/-/g, " ");
  if (!query) { list.classList.remove("visible"); return; }
  const known = new Map();
  recipes.flatMap(recipe => recipe.ingredients).forEach(item => known.set(item.id, item.name));
  state.pantry.forEach(id => known.delete(id));
  const matches = [...known.entries()].filter(([id, name]) => `${id.replace(/-/g, " ")} ${name}`.toLowerCase().includes(query)).slice(0,8);
  list.innerHTML = matches.map(([id,name]) => `<li role="option"><button type="button" data-suggestion="${escapeHTML(id)}">${escapeHTML(name)}</button></li>`).join("");
  list.classList.toggle("visible", matches.length > 0);
}
async function init() {
  try {
    const response = await fetch("./recipes.json");
    if (!response.ok) throw new Error(`Recipe file returned ${response.status}`);
    recipes = await response.json();
    if (!Array.isArray(recipes) || !recipes.length) throw new Error("Recipe collection is empty or invalid.");
  } catch (error) {
    console.error("Unable to load the recipe collection.", error);
    document.querySelector("#recipe-grid").innerHTML = `<div class="empty-state"><h3>Recipes couldn't be loaded</h3><p>Please check your connection and refresh. If you opened this as a file, use a local web server as described in the README.</p></div>`;
    return;
  }
  document.querySelector("#recipe-result-count").textContent = `${recipes.length} recipes, ready when you are`;
  const cuisineFilter = document.querySelector("#cuisine-filter");
  [...new Set(recipes.map(recipe => recipe.cuisine))].sort().forEach(cuisine => cuisineFilter.add(new Option(cuisine,cuisine)));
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
    fridgeDoor.setAttribute("aria-label", open ? "Close fridge" : "Open fridge");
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
      showToast(isFavourite(id) ? "Saved to your favourites." : "Removed from your favourites.");
      return;
    }
    const card = event.target.closest(".recipe-card[data-recipe]");
    if (card) { openRecipe(card.dataset.recipe,Boolean(card.closest("#match-grid"))); return; }
    const add = event.target.closest("[data-ingredient]");
    if (add) { addPantryIngredient(add.dataset.ingredient); return; }
    const remove = event.target.closest("[data-remove-ingredient]");
    if (remove) {
      state.pantry = state.pantry.filter(id => id !== remove.dataset.removeIngredient);
      persist(STORAGE.pantry, state.pantry); renderPantry(); return;
    }
    const suggestion = event.target.closest("[data-suggestion]");
    if (suggestion) { addPantryIngredient(suggestion.dataset.suggestion); return; }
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
  ingredientInput.addEventListener("input",showSuggestions);
  ingredientInput.addEventListener("keydown",event => {
    if (event.key === "Enter") { event.preventDefault(); const first = document.querySelector("[data-suggestion]"); addPantryIngredient(first ? first.dataset.suggestion : ingredientInput.value); }
    if (event.key === "Escape") document.querySelector("#ingredient-suggestions").classList.remove("visible");
  });
  document.querySelector("#add-ingredient").addEventListener("click",() => addPantryIngredient(ingredientInput.value));
  document.querySelector("#clear-pantry").addEventListener("click",() => {
    state.pantry = []; persist(STORAGE.pantry,state.pantry); renderPantry(); showToast("Kitchen ingredients cleared.");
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
    addShoppingItem({id:normalize(name),name:known?.name || name,quantity:null,unit,category:known?.category || "Other"});
    event.target.reset(); renderShopping(); showToast(`${name} added to your list.`);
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
    if (!count) { showToast("No purchased items to clear."); return; }
    state.shopping = state.shopping.filter(item => !item.purchased); persist(STORAGE.shopping,state.shopping); renderShopping(); showToast("Purchased items cleared.");
  });
  document.querySelector("#clear-list").addEventListener("click",() => {
    if (!state.shopping.length) return;
    if (!window.confirm("Clear your entire shopping list?")) return;
    state.shopping = []; persist(STORAGE.shopping,state.shopping); renderShopping(); showToast("Shopping list cleared.");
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
