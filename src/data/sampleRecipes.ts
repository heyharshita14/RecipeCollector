import type { Category, CookbookSnapshot, Difficulty, Recipe } from "../types";

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;
const ingredients = (items: Array<[string, string]>) => items.map(([quantity, name], index) => ({
  id: `ingredient-${index + 1}`,
  quantity,
  name,
}));
const steps = (items: string[]) => items.map((instruction, index) => ({
  id: `step-${index + 1}`,
  instruction,
}));

function sample(
  id: string,
  title: string,
  category: Category,
  image: string,
  description: string,
  prepTime: number,
  cookTime: number,
  servings: number,
  difficulty: Difficulty,
  items: Array<[string, string]>,
  method: string[],
  tags: string[],
): Recipe {
  const timestamp = "2026-01-15T12:00:00.000Z";
  return {
    id,
    title,
    category,
    image: photo(image),
    description,
    prepTime,
    cookTime,
    servings,
    difficulty,
    ingredients: ingredients(items),
    instructions: steps(method),
    tags,
    isFavorite: false,
    isSample: true,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export const SAMPLE_RECIPES: Recipe[] = [
  sample("sample-alfredo", "Creamy Alfredo Pasta", "Dinner", "photo-1473093295043-cdd812d0e601", "Silky parmesan cream sauce clings to every ribbon of pasta in this weeknight classic.", 10, 20, 4, "Easy",
    [["350 g", "fettuccine"], ["2 tbsp", "unsalted butter"], ["1 cup", "heavy cream"], ["1 cup", "freshly grated parmesan"], ["2 cloves", "garlic, minced"], ["to taste", "black pepper"]],
    ["Bring a large pot of salted water to a boil and cook the fettuccine until just al dente. Reserve a cup of pasta water before draining.", "Melt the butter in a wide pan. Add garlic and cook gently until fragrant, then pour in the cream and simmer for 2 minutes.", "Whisk in parmesan until smooth. Toss the pasta through the sauce, loosening with pasta water. Finish with black pepper and extra parmesan."], ["comfort food", "pasta", "vegetarian"]),
  sample("sample-pizza", "Classic Margherita Pizza", "Dinner", "photo-1579751626657-72bc17010498", "A crisp, blistered crust topped simply with tomato, mozzarella, and fresh basil.", 25, 12, 2, "Medium",
    [["1", "pizza dough ball"], ["½ cup", "crushed tomatoes"], ["150 g", "fresh mozzarella"], ["1 handful", "fresh basil leaves"], ["1 tbsp", "olive oil"], ["to taste", "sea salt"]],
    ["Heat a pizza stone or heavy baking tray in the oven at its highest setting for at least 30 minutes.", "Stretch the dough into a thin round. Spread a light layer of crushed tomato, season, and scatter torn mozzarella over the top.", "Bake until the crust is puffed and charred in spots. Finish with basil leaves and a drizzle of olive oil."], ["pizza", "vegetarian", "weekend"]),
  sample("sample-avocado", "Smashed Avocado Toast", "Breakfast", "photo-1525351484163-7529414344d8", "Creamy avocado, a squeeze of lemon, and chilli flakes on golden sourdough.", 8, 5, 2, "Easy",
    [["2 slices", "thick sourdough"], ["1", "ripe avocado"], ["½", "lemon, juiced"], ["1 pinch", "chilli flakes"], ["to taste", "flaky sea salt"], ["1 tbsp", "extra-virgin olive oil"]],
    ["Toast the sourdough until deeply golden and crisp at the edges.", "Scoop the avocado into a bowl. Add lemon juice and salt, then gently smash with a fork, leaving a little texture.", "Pile onto the toast, finish with chilli flakes and olive oil, and serve straight away."], ["quick", "vegetarian", "brunch"]),
  sample("sample-biryani", "Chicken Biryani", "Dinner", "photo-1589302168068-964664d93dc0", "Fragrant basmati rice and warmly spiced chicken layered together for a celebratory one-pot meal.", 25, 55, 6, "Hard",
    [["700 g", "chicken thighs"], ["2 cups", "basmati rice"], ["1 cup", "plain yogurt"], ["2", "onions, thinly sliced"], ["2 tbsp", "biryani spice blend"], ["½ cup", "fresh coriander and mint"]],
    ["Rinse and soak the rice for 20 minutes. Mix the chicken with yogurt, spices, and salt; leave to marinate while you prepare the onions.", "Brown the onions in oil until deep golden. Add the chicken and cook until sealed. Parboil the rice separately until just shy of tender.", "Layer the rice over the chicken with herbs and a splash of saffron water. Cover tightly and steam on low until the rice is fluffy and chicken is tender."], ["spiced", "family meal", "make ahead"]),
  sample("sample-lava-cake", "Chocolate Lava Cake", "Desserts", "photo-1606313564200-e75d5e30476c", "Warm little chocolate cakes with a tender centre that flows when you break through.", 15, 12, 4, "Medium",
    [["120 g", "dark chocolate"], ["100 g", "unsalted butter"], ["2", "eggs"], ["2", "egg yolks"], ["¼ cup", "caster sugar"], ["2 tbsp", "plain flour"]],
    ["Butter four ramekins and dust lightly with cocoa. Melt chocolate and butter together until smooth, then cool slightly.", "Whisk eggs, yolks, and sugar until pale. Fold in the chocolate mixture, then sift and fold in the flour.", "Divide between ramekins and bake at 220°C for 10–12 minutes. Rest briefly, turn out, and serve immediately."], ["chocolate", "dessert", "baking"]),
  sample("sample-fried-rice", "Vegetable Fried Rice", "Lunch", "photo-1512058564366-18510be2db19", "A fast, colourful fried rice that turns leftover grains into a satisfying lunch.", 12, 12, 3, "Easy",
    [["3 cups", "cold cooked rice"], ["1 cup", "mixed vegetables"], ["2", "eggs, lightly beaten"], ["2 tbsp", "soy sauce"], ["2", "spring onions"], ["1 tsp", "toasted sesame oil"]],
    ["Break up the cold rice with your hands so no clumps remain. Heat a wok until very hot and add a little neutral oil.", "Scramble the eggs, then set aside. Stir-fry the vegetables until bright and just tender.", "Add rice and toss until hot. Return the egg to the pan, season with soy sauce and sesame oil, and scatter over sliced spring onions."], ["quick", "vegetarian", "lunch"]),
  sample("sample-pancakes", "Blueberry Pancakes", "Breakfast", "photo-1528207776546-365bb710ee93", "Fluffy golden pancakes dotted with juicy blueberries and ready for a generous pour of maple syrup.", 10, 15, 4, "Easy",
    [["1½ cups", "plain flour"], ["1 tbsp", "baking powder"], ["1¼ cups", "milk"], ["1", "large egg"], ["1 cup", "fresh blueberries"], ["2 tbsp", "melted butter"]],
    ["Whisk flour and baking powder in a large bowl. In a second bowl, whisk milk, egg, and melted butter.", "Pour the wet ingredients into the dry and fold gently until just combined. Fold through the blueberries.", "Cook small ladles of batter in a lightly buttered pan. Flip when bubbles appear and cook until golden on both sides."], ["breakfast", "brunch", "family favourite"]),
  sample("sample-greek-salad", "Greek Salad", "Lunch", "photo-1540420773420-3366772f4999", "Crunchy cucumber, ripe tomatoes, briny olives, and feta dressed simply with oregano.", 15, 0, 4, "Easy",
    [["4", "ripe tomatoes"], ["1", "cucumber"], ["½", "red onion"], ["¾ cup", "Kalamata olives"], ["150 g", "feta"], ["3 tbsp", "olive oil"]],
    ["Cut the tomatoes into wedges and slice the cucumber into generous half-moons. Thinly slice the red onion.", "Arrange vegetables and olives on a platter. Place the feta on top in one piece or break into large chunks.", "Drizzle generously with olive oil, sprinkle with dried oregano and salt, and serve at room temperature."], ["fresh", "vegetarian", "no-cook"]),
];

export const INITIAL_SNAPSHOT: CookbookSnapshot = {
  recipes: SAMPLE_RECIPES,
  collections: [],
  settings: { theme: "light" },
  customCategories: [],
};
