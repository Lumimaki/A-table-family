// Run with node --test tests/pantry.test.cjs. No browser or dependencies needed.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const recipes = JSON.parse(read("recipes.json"));

async function kitchen() {
  const elements = new Map();
  function field(selector) {
    if (!elements.has(selector)) elements.set(selector, {
      value: "", textContent: "", classList: {toggle(){}, remove(){}},
      add(){}, querySelector: field, querySelectorAll: () => []
    });
    return elements.get(selector);
  }
  const context = vm.createContext({
    document: {querySelector: field}, navigator: {}, Option: class {},
    localStorage: {getItem: () => null, setItem(){}},
    fetch: async () => ({ok:true, json:async () => recipes})
  });
  const api = await vm.runInContext(read("app.js").replace(/init\(\);\s*$/, `
    setupEvents = () => {};
    showToast = () => {};
    init().then(() => ({state, matching, rankedMatches, addPantryIngredient,
      addRecipeToShopping, pantryNames, normalize, renderPantry, renderMatches}))
  `), context);
  api.renderPantry();
  return {...api, field};
}

test("every recipe is discoverable with its required ingredients alone", async () => {
  const {state, rankedMatches, pantryNames, normalize} = await kitchen();
  for (const [id, name] of pantryNames) assert.equal(normalize(name), id, name);
  state.staples = false;
  for (const recipe of recipes) {
    state.pantry = recipe.ingredients.filter(i => !i.optional).map(i => i.id);
    assert.ok(recipe.mainIngredients.length && recipe.mainIngredients.every(id => state.pantry.includes(id)), recipe.id);
    assert.ok(rankedMatches(0).some(x => x.recipe === recipe), recipe.id);
  }
});

test("Finnish lists, duplicate aliases and unknown input", async () => {
  const {addPantryIngredient, state, field, rankedMatches} = await kitchen();
  addPantryIngredient("Perunaa, MUNIA ja sipulia, muna, xyz");
  assert.deepEqual([...state.pantry], ["potato", "egg", "onion"]);
  assert.equal(field("#ingredient-search").value, "xyz");
  assert.equal(rankedMatches(Infinity)[0].recipe.id, "potato-tortilla");
  addPantryIngredient("keitetty ja jäähdytetty riisi, paprika, paprikajauhe");
  assert.deepEqual(state.pantry.slice(-3).join(), "cooked-rice,bell-pepper,paprika");
});

test("staples, shopping limits, required ingredient and missing-only shopping agree", async () => {
  const {state, rankedMatches, addRecipeToShopping, field, renderMatches} = await kitchen();
  state.pantry = ["olive-oil", "salt", "black-pepper"];
  assert.equal(rankedMatches(Infinity).length, 0);
  state.pantry = ["potato", "egg", "onion"];
  assert.equal(rankedMatches(0)[0].recipe.id, "potato-tortilla");
  state.staples = false;
  assert.equal(rankedMatches(0).length, 0);
  assert.equal(rankedMatches(1).length, 0);
  assert.equal(rankedMatches(2, "egg")[0].recipe.id, "potato-tortilla");
  field("#missing-limit").value = "2";
  field("#must-use").value = "egg";
  renderMatches();
  assert.match(field("#match-grid").innerHTML, /Puuttuu 2 ainesta/);
  addRecipeToShopping("potato-tortilla", true);
  assert.deepEqual([...state.shopping.map(i => i.id)], ["olive-oil", "salt"]);
  assert.equal(rankedMatches(Infinity, "banana").length, 0);
});

test("no seasoning-only, missing protein or raw-for-cooked matches", async () => {
  const {state, rankedMatches, matching} = await kitchen();
  state.pantry = ["garlic", "salt"];
  assert.equal(rankedMatches(Infinity).length, 0);
  for (const [id, protein] of [["tuna-pasta-bake","tuna"], ["chicken-arroz","chicken"], ["salmon-fishcakes","cooked-salmon"]]) {
    const recipe = recipes.find(r => r.id === id);
    state.pantry = recipe.ingredients.map(i => i.id).filter(i => i !== protein).concat("salmon");
    assert.ok(!rankedMatches(Infinity).some(x => x.recipe === recipe));
  }
  state.pantry = ["rice", "egg"];
  assert.ok(matching(recipes.find(r => r.id === "fried-rice-egg-veg")).missing.some(i => i.id === "cooked-rice"));
});
