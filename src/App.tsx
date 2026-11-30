import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownWideNarrow, ArrowLeft, ArrowRight, BookHeart, BookOpen, Check, ChevronDown,
  Clock3, CookingPot, Download, Heart, LayoutGrid, List, Menu, Pencil, Plus, Printer, Search, Settings2,
  Sparkles, Trash2, X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams,
} from "react-router-dom";
import RecipeCard from "./components/RecipeCard";
import RecipeForm from "./components/RecipeForm";
import { useCookbook } from "./hooks/useCookbook";
import { isSnapshot } from "./services/storage";
import { CATEGORIES, type ApplicationSettings, type BuiltInCategory, type Category, type Collection, type CustomCategory, type CookbookSnapshot, type Recipe } from "./types";

const categoryPhotos: Record<BuiltInCategory, string> = {
  Breakfast: "photo-1533089860892-a7c6f0a88666",
  Lunch: "photo-1547592180-85f173990554",
  Dinner: "photo-1473093295043-cdd812d0e601",
  Desserts: "photo-1488477181946-6428a0291777",
  Snacks: "photo-1541592106381-b31e9677c0e5",
  Beverages: "photo-1513558161293-cdaf765edfd7",
};
const categoryDescriptions: Record<BuiltInCategory, string> = {
  Breakfast: "Slow mornings, quick starts, and everything in between.",
  Lunch: "Bright, lovely things to look forward to at midday.",
  Dinner: "Comforting favourites and the meals that bring us together.",
  Desserts: "A little something sweet, because there is always room.",
  Snacks: "Little bites for the moments between meals.",
  Beverages: "A refreshing sip to go with whatever is on the menu.",
};
const imageUrl = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;

function matchesSearch(recipe: Recipe, query: string) {
  const search = query.trim().toLowerCase();
  return !search || [
    recipe.title, recipe.description, recipe.category, ...recipe.tags,
    ...recipe.ingredients.flatMap((item) => [item.name, item.quantity]),
  ].some((value) => value.toLowerCase().includes(search));
}

function AppShell() {
  const book = useCookbook();
  const availableCategories = [...CATEGORIES, ...(book.customCategories ?? []).map((category) => category.name)];
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileNav(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    document.documentElement.dataset.theme = book.settings.theme;
  }, [book.settings.theme]);

  const globalResults = useMemo(() => search.trim()
    ? book.recipes.filter((recipe) => matchesSearch(recipe, search)).slice(0, 5)
    : [], [book.recipes, search]);

  const showError = (message: string) => setToast(message);
  const persistFavorite = async (recipe: Recipe) => {
    if (await book.toggleFavorite(recipe)) setToast(recipe.isFavorite ? "Removed from favourites" : "Saved to favourites");
  };
  const removeRecipe = async (recipe: Recipe) => {
    if (!window.confirm(`Remove “${recipe.title}” from your cookbook? This cannot be undone.`)) return;
    if (await book.deleteRecipe(recipe.id)) setToast("Recipe removed");
  };
  const addToCollection = async (collectionId: string, recipeId: string) => {
    const collection = book.collections.find((item) => item.id === collectionId);
    if (!collection) return;
    const alreadyAdded = collection.recipeIds.includes(recipeId);
    const updated = {
      ...collection,
      recipeIds: alreadyAdded ? collection.recipeIds.filter((id) => id !== recipeId) : [...collection.recipeIds, recipeId],
    };
    if (await book.saveCollection(updated)) setToast(alreadyAdded ? `Removed from ${collection.name}` : `Added to ${collection.name}`);
  };
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate(`/recipes${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`);
  };
  const cardProps = { collections: book.collections, onFavorite: (recipe: Recipe) => void persistFavorite(recipe), onDelete: (recipe: Recipe) => void removeRecipe(recipe), onCollection: (collectionId: string, recipeId: string) => void addToCollection(collectionId, recipeId) };

  if (!book.ready) return <div className="loading-screen"><div className="loading-mark"><CookingPot size={24} /></div><p>Setting the table…</p><div className="loading-skeleton" aria-hidden="true"><div className="skeleton-hero"><span /><span /><span /></div><div className="skeleton-row"><span /><span /><span /></div></div></div>;

  return (
    <div className={`app-frame ${book.settings.theme === "dark" ? "theme-dark" : ""}`}>
      {mobileNav && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand-lockup" aria-label="Recipe Collector home">
          <span className="brand-symbol"><CookingPot size={20} /></span>
          <span>Recipe<span> Collector</span><small>YOUR PERSONAL COOKBOOK</small></span>
        </Link>
        <div className="sidebar-label">YOUR KITCHEN</div>
        <nav className="side-nav" aria-label="Main navigation">
          <NavLink end to="/" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><BookOpen size={17} /> Overview</NavLink>
          <NavLink to="/recipes?sort=title" className={() => `side-link ${location.pathname === "/recipes" && new URLSearchParams(location.search).get("sort") === "title" ? "active" : ""}`}><Search size={17} /> Discover Recipes</NavLink>
          <NavLink to="/recipes" className={() => `side-link ${location.pathname.startsWith("/recipes") && new URLSearchParams(location.search).get("sort") !== "title" ? "active" : ""}`}><CookingPot size={17} /> My Cookbook<span className="side-count">{book.recipes.length}</span></NavLink>
          <NavLink to="/collections" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><BookHeart size={17} /> Collections<span className="side-count">{book.collections.length}</span></NavLink>
          <NavLink to="/favorites" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><Heart size={17} /> Favourites<span className="side-count">{book.recipes.filter((recipe) => recipe.isFavorite).length}</span></NavLink>
          <NavLink to="/categories" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><LayoutGrid size={17} /> Categories</NavLink>
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-tip">
          <span className="tip-icon"><Sparkles size={16} /></span>
          <p>Good food is all the better when you remember how to make it.</p>
          <small>A LITTLE KITCHEN WISDOM</small>
        </div>
        <NavLink to="/settings" className={({ isActive }) => `side-link settings-link ${isActive ? "active" : ""}`}><Settings2 size={17} /> Settings</NavLink>
        <div className="sidebar-profile"><span className="avatar">L</span><span><b>Your cookbook</b><small>{book.mode === "local" ? "Saved on this device" : "Synced with Supabase"}</small></span><ChevronDown size={15} /></div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button type="button" className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumbs"><span>My kitchen</span><span className="breadcrumb-divider">/</span><b>{pageLabel(location.pathname, location.search)}</b></div>
          <div className="topbar-actions">
            <div className="global-search-wrap">
              <form className="global-search" onSubmit={handleSearch}>
                <Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your recipes…" aria-label="Search all recipes" />
                {search && <button type="button" className="search-clear" onClick={() => setSearch("")} aria-label="Clear search"><X size={14} /></button>}
                <kbd>⌘ K</kbd>
              </form>
              {globalResults.length > 0 && <div className="search-popover">
                {globalResults.map((recipe) => <Link key={recipe.id} to={`/recipes/${recipe.id}`} onClick={() => setSearch("")}><span className="search-result-image" style={{ backgroundImage: `url("${recipe.image}")` }} /><span><b>{recipe.title}</b><small>{recipe.category} · {recipe.prepTime + recipe.cookTime} min</small></span><ArrowRight size={15} /></Link>)}
                <button type="button" className="search-all" onClick={() => { navigate(`/recipes?q=${encodeURIComponent(search)}`); setSearch(""); }}>See all matching recipes <ArrowRight size={14} /></button>
              </div>}
            </div>
            <Link to="/recipes/new" className="button button-primary top-add"><Plus size={16} /><span>Add recipe</span></Link>
          </div>
        </header>
        <main className="page-content">
          {book.error && <div className="storage-alert" role="alert">{book.error}</div>}
          <Routes>
            <Route path="/" element={<Dashboard recipes={book.recipes} collections={book.collections} onFavorite={cardProps.onFavorite} onDelete={cardProps.onDelete} onCollection={cardProps.onCollection} />} />
            <Route path="/recipes" element={<RecipesPage recipes={book.recipes} categories={availableCategories} {...cardProps} />} />
            <Route path="/recipes/new" element={<EditorPage categories={availableCategories} onSave={book.saveRecipe} notify={showError} />} />
            <Route path="/recipes/:recipeId/edit" element={<EditorPage categories={availableCategories} recipes={book.recipes} onSave={book.saveRecipe} notify={showError} />} />
            <Route path="/recipes/:recipeId" element={<RecipeDetails recipes={book.recipes} onFavorite={cardProps.onFavorite} onEdit={() => {}} />} />
            <Route path="/categories" element={<CategoriesPage recipes={book.recipes} customCategories={book.customCategories ?? []} onSaveCategory={book.saveCategory} onDeleteCategory={book.deleteCategory} notify={showError} />} />
            <Route path="/favorites" element={<FavoritesPage recipes={book.recipes} {...cardProps} />} />
            <Route path="/collections" element={<CollectionsPage recipes={book.recipes} onSave={book.saveCollection} onDeleteCollection={book.deleteCollection} notify={showError} {...cardProps} />} />
            <Route path="/collections/:collectionId" element={<CollectionDetail recipes={book.recipes} onSave={book.saveCollection} onDeleteCollection={book.deleteCollection} notify={showError} {...cardProps} />} />
            <Route path="/settings" element={<SettingsPage snapshot={book} onSettings={book.updateSettings} onReplace={book.replaceSnapshot} onReset={book.reset} notify={showError} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="app-footer"><span>Good food, saved for later.</span><span>RECIPE COLLECTOR <i>·</i> {book.mode === "local" ? "LOCAL COOKBOOK" : "SUPABASE SYNC"}</span></footer>
      </div>
      <AnimatePresence>
        {toast && <motion.div className="toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} role="status"><Check size={16} />{toast}<button className="toast-close" onClick={() => setToast("")} aria-label="Dismiss notification"><X size={14} /></button></motion.div>}
      </AnimatePresence>
      <KeyboardSearch onOpen={() => {
        const input = document.querySelector<HTMLInputElement>(".global-search input");
        input?.focus();
      }} />
    </div>
  );
}

function pageLabel(path: string, search = "") {
  if (path === "/") return "Overview";
  if (path.startsWith("/recipes/new")) return "Add recipe";
  if (path.includes("/edit")) return "Edit recipe";
  if (path.startsWith("/recipes/")) return "Recipe details";
  if (path === "/recipes") return new URLSearchParams(search).get("sort") === "title" ? "Discover Recipes" : "My Cookbook";
  return ({ "/categories": "Categories", "/collections": "Collections", "/favorites": "Favourites", "/settings": "Settings" } as Record<string, string>)[path] ?? (path.startsWith("/collections/") ? "Your collection" : "My kitchen");
}

function KeyboardSearch({ onOpen }: { onOpen: () => void }) {
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpen();
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [onOpen]);
  return null;
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}<span>.</span></h1>{description && <p className="page-description">{description}</p>}</div>{action}</div>;
}

function RecipeGrid({ recipes, ...props }: { recipes: Recipe[]; collections: Collection[]; onFavorite: (recipe: Recipe) => void; onDelete: (recipe: Recipe) => void; onCollection: (collectionId: string, recipeId: string) => void; layout?: "grid" | "list" }) {
  if (!recipes.length) return <EmptyState title="Nothing on the menu just yet" description="Try a different search, or add a new recipe to your collection." />;
  return <motion.div layout className={`recipe-grid ${props.layout === "list" ? "list-layout" : ""}`}>{recipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} collections={props.collections} onFavorite={props.onFavorite} onDelete={props.onDelete} onCollection={props.onCollection} layout={props.layout} />)}</motion.div>;
}

function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-state-icon"><CookingPot size={25} /></span><h2>{title}</h2><p>{description}</p>{action}</div>;
}

function Dashboard({ recipes, collections, onFavorite, onDelete, onCollection }: { recipes: Recipe[]; collections: Collection[]; onFavorite: (recipe: Recipe) => void; onDelete: (recipe: Recipe) => void; onCollection: (collectionId: string, recipeId: string) => void }) {
  const favorites = recipes.filter((recipe) => recipe.isFavorite);
  const recentlyAdded = [...recipes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const featured = recipes.find((recipe) => recipe.isFavorite) ?? recipes[0];
  return <div className="dashboard-page">
    <section className="hero-panel">
      <div className="hero-copy"><p className="eyebrow"><Sparkles size={14} /> A LITTLE INSPIRATION FOR LATER</p><h1>GOOD FOOD.<br /><em>GREAT STORIES.</em></h1><p>Your personal space for recipes worth remembering.</p><Link to="/recipes/new" className="button button-primary">Add a recipe <ArrowRight size={16} /></Link></div>
      <div className="hero-image" role="img" aria-label="A table filled with colourful fresh food"><div className="hero-note"><span className="hero-note-mark">✳</span><span>Made with love<small>and a little extra butter</small></span></div></div>
      <div className="hero-stamp"><b>{recipes.length.toString().padStart(2, "0")}</b><span>recipes<br />collected</span></div>
    </section>
    <section className="stats-row" aria-label="Cookbook summary">
      <StatCard label="Recipes in your cookbook" value={recipes.length} note="Your growing collection" icon={<CookingPot size={18} />} />
      <StatCard label="Saved favourites" value={favorites.length} note="Always worth making again" icon={<Heart size={18} />} />
      <StatCard label="Personal collections" value={collections.length} note="Little cookbooks of your own" icon={<BookHeart size={18} />} />
    </section>
    <section className="content-section">
      <div className="section-head"><div><p className="eyebrow">FRESH FROM YOUR KITCHEN</p><h2>Recently added</h2></div><Link to="/recipes" className="subtle-link">All recipes <ArrowRight size={15} /></Link></div>
      <RecipeGrid recipes={recentlyAdded} collections={collections} onFavorite={onFavorite} onDelete={onDelete} onCollection={onCollection} />
    </section>
    {featured && <section className="featured-section">
      <div className="featured-photo" style={{ backgroundImage: `url("${featured.image}")` }}><span className="featured-ribbon"><Sparkles size={14} /> A little something special</span></div>
      <div className="featured-copy"><p className="eyebrow">YOUR KITCHEN'S LITTLE STAR</p><span className="featured-category">{featured.category} <i>·</i> {featured.prepTime + featured.cookTime} min</span><h2>{featured.title}</h2><p>{featured.description}</p><Link to={`/recipes/${featured.id}`} className="button button-quiet">Take a closer look <ArrowRight size={16} /></Link></div>
    </section>}
    <section className="content-section category-preview-section">
      <div className="section-head"><div><p className="eyebrow">WHAT ARE YOU IN THE MOOD FOR?</p><h2>Find your kind of good</h2></div><Link to="/categories" className="subtle-link">All categories <ArrowRight size={15} /></Link></div>
      <div className="category-preview-grid">{CATEGORIES.slice(0, 4).map((category) => <Link to={`/recipes?category=${encodeURIComponent(category)}`} className="category-preview" key={category}><img src={imageUrl(categoryPhotos[category])} alt="" loading="lazy" /><span>{category}<small>{recipes.filter((recipe) => recipe.category === category).length} recipes</small></span><ArrowRight size={15} /></Link>)}</div>
    </section>
  </div>;
}

function StatCard({ label, value, note, icon }: { label: string; value: number; note: string; icon: ReactNode }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><b>{value.toString().padStart(2, "0")}</b><small>{note}</small></div>;
}

function RecipesPage({ recipes, categories, collections, onFavorite, onDelete, onCollection }: { recipes: Recipe[]; categories: Category[]; collections: Collection[]; onFavorite: (recipe: Recipe) => void; onDelete: (recipe: Recipe) => void; onCollection: (collectionId: string, recipeId: string) => void }) {
  const [params, setParams] = useSearchParams();
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const search = params.get("q") ?? "";
  const category = params.get("category") ?? "All";
  const difficulty = params.get("difficulty") ?? "All";
  const time = params.get("time") ?? "Any";
  const sort = params.get("sort") ?? "newest";
  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (!value || value === "All" || value === "Any" || value === "newest") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }
  const visible = recipes.filter((recipe) => matchesSearch(recipe, search)
    && (category === "All" || recipe.category === category)
    && (difficulty === "All" || recipe.difficulty === difficulty)
    && (time === "Any" || (time === "Under 30 min" ? recipe.prepTime + recipe.cookTime < 30 : time === "30–60 min" ? recipe.prepTime + recipe.cookTime >= 30 && recipe.prepTime + recipe.cookTime <= 60 : recipe.prepTime + recipe.cookTime > 60)));
  visible.sort((a, b) => sort === "title" ? a.title.localeCompare(b.title) : sort === "quickest" ? a.prepTime + a.cookTime - b.prepTime - b.cookTime : b.createdAt.localeCompare(a.createdAt));
  const clear = () => setParams({});
  return <div className="listing-page">
    <PageHeading eyebrow="YOUR PERSONAL COOKBOOK" title="My recipes" description="Every good thing you've cooked, saved, or promised yourself you'd make again." action={<Link to="/recipes/new" className="button button-primary"><Plus size={16} /> New recipe</Link>} />
    <div className="library-toolbar">
      <div className="filter-fields">
        <label className="filter-select"><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setFilter("category", event.target.value)}><option value="All">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
        <label className="filter-select"><span className="sr-only">Filter by difficulty</span><select value={difficulty} onChange={(event) => setFilter("difficulty", event.target.value)}><option value="All">Any difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option></select><ChevronDown size={14} /></label>
        <label className="filter-select"><span className="sr-only">Filter by cooking time</span><select value={time} onChange={(event) => setFilter("time", event.target.value)}><option value="Any">Any cooking time</option><option>Under 30 min</option><option>30–60 min</option><option>Over 60 min</option></select><ChevronDown size={14} /></label>
      </div>
      <div className="sort-layout"><label className="filter-select sort-select"><ArrowDownWideNarrow size={15} /><span className="sr-only">Sort recipes</span><select value={sort} onChange={(event) => setFilter("sort", event.target.value)}><option value="newest">Recently added</option><option value="title">Name A–Z</option><option value="quickest">Quickest first</option></select><ChevronDown size={14} /></label><div className="layout-toggle" role="group" aria-label="Recipe layout"><button className={layout === "grid" ? "selected" : ""} type="button" onClick={() => setLayout("grid")} aria-label="Grid view"><LayoutGrid size={16} /></button><button className={layout === "list" ? "selected" : ""} type="button" onClick={() => setLayout("list")} aria-label="List view"><List size={17} /></button></div></div>
    </div>
    <div className="results-caption"><span>{visible.length} {visible.length === 1 ? "recipe" : "recipes"} on the menu</span>{(search || category !== "All" || difficulty !== "All" || time !== "Any") && <button type="button" onClick={clear}>Clear filters <X size={13} /></button>}</div>
    <RecipeGrid recipes={visible} collections={collections} onFavorite={onFavorite} onDelete={onDelete} onCollection={onCollection} layout={layout} />
  </div>;
}

function FavoritesPage({ recipes, collections, onFavorite, onDelete, onCollection }: { recipes: Recipe[]; collections: Collection[]; onFavorite: (recipe: Recipe) => void; onDelete: (recipe: Recipe) => void; onCollection: (collectionId: string, recipeId: string) => void }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const favorites = recipes.filter((recipe) => recipe.isFavorite && matchesSearch(recipe, query));
  favorites.sort((a, b) => sort === "title" ? a.title.localeCompare(b.title) : b.createdAt.localeCompare(a.createdAt));
  return <div className="listing-page">
    <PageHeading eyebrow="THE ONES YOU LOVE" title="Favourites" description="Your most-loved recipes, gathered in one lovely place." />
    <div className="library-toolbar favorites-toolbar"><label className="inline-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search favourites…" aria-label="Search favourites" /></label><label className="filter-select"><span className="sr-only">Sort favourites</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Recently added</option><option value="title">Name A–Z</option></select><ChevronDown size={14} /></label></div>
    {favorites.length === 0 && !query ? <EmptyState title="Your next favourite is waiting" description="Tap the heart on any recipe to save it here for later." action={<Link to="/recipes" className="button button-quiet">Explore recipes <ArrowRight size={15} /></Link>} /> : <RecipeGrid recipes={favorites} collections={collections} onFavorite={onFavorite} onDelete={onDelete} onCollection={onCollection} />}
  </div>;
}

function CategoriesPage({ recipes, customCategories, onSaveCategory, onDeleteCategory, notify }: { recipes: Recipe[]; customCategories: CustomCategory[]; onSaveCategory: (category: CustomCategory) => Promise<boolean>; onDeleteCategory: (id: string) => Promise<boolean>; notify: (message: string) => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const allNames = [...CATEGORIES, ...customCategories.map((category) => category.name)];
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const categoryName = name.trim();
    if (!categoryName) return setError("Enter a category name.");
    if (["All", "Any", ...allNames].some((item) => item.toLowerCase() === categoryName.toLowerCase())) return setError("That category name is reserved or already in use.");
    const saved = await onSaveCategory({ id: crypto.randomUUID(), name: categoryName, createdAt: new Date().toISOString() });
    if (saved) {
      setName("");
      setError("");
      notify("Custom category created");
    }
  }
  async function rename(category: CustomCategory) {
    const nextName = window.prompt("Choose a new name for this category:", category.name);
    if (nextName === null) return;
    const categoryName = nextName.trim();
    if (!categoryName) return setError("Enter a category name.");
    if (["All", "Any", ...CATEGORIES, ...customCategories.filter((item) => item.id !== category.id).map((item) => item.name)].some((item) => item.toLowerCase() === categoryName.toLowerCase())) return setError("That category name is reserved or already in use.");
    if (await onSaveCategory({ ...category, name: categoryName })) {
      setError("");
      notify("Category updated");
    }
  }
  async function remove(category: CustomCategory) {
    if (!window.confirm(`Delete “${category.name}”? Recipes in this category will be moved to Dinner.`)) return;
    if (await onDeleteCategory(category.id)) notify("Category deleted; its recipes were moved to Dinner");
  }
  const categories = [
    ...CATEGORIES.map((category) => ({ name: category, customCategory: undefined as CustomCategory | undefined })),
    ...customCategories.map((category) => ({ name: category.name, customCategory: category })),
  ];
  return <div className="listing-page">
    <PageHeading eyebrow="A LITTLE SOMETHING FOR EVERY MOOD" title="Browse by category" description="Explore the classics, find recipes for every mood—from everyday favourites to special-occasion dishes—and create your own categories to keep them together." />
    <form className="create-collection create-category" onSubmit={(event) => void create(event)}>
      <span className="create-collection-icon"><LayoutGrid size={20} /></span>
      <label className="field">Create a custom category<input required maxLength={40} value={name} onChange={(event) => { setName(event.target.value); setError(""); }} placeholder="e.g. Weeknight favourites" /></label>
      <button className="button button-primary" type="submit"><Plus size={16} /> Add category</button>
      {error && <span className="form-error" role="alert">{error}</span>}
    </form>
    <div className="categories-grid">{categories.map(({ name: category, customCategory }, index) => {
      const count = recipes.filter((recipe) => recipe.category === category).length;
      const builtIn = CATEGORIES.includes(category as BuiltInCategory);
      const photo = categoryPhotos[builtIn ? category as BuiltInCategory : "Dinner"];
      const description = builtIn ? categoryDescriptions[category as BuiltInCategory] : "A place for your own recipes and kitchen traditions.";
      return <motion.article whileHover={{ y: -4 }} className="category-card" key={customCategory?.id ?? category}>
        <img src={imageUrl(photo)} alt="" loading="lazy" />
        <span className="category-card-number">{String(index + 1).padStart(2, "0")}</span>
        <span className="category-card-shade" />
        <Link to={`/recipes?category=${encodeURIComponent(category)}`} className="category-card-content"><b>{category}</b><small>{description}</small><span className="category-card-count">{count} {count === 1 ? "recipe" : "recipes"} <ArrowRight size={15} /></span></Link>
        {customCategory && <div className="category-card-actions"><button className="icon-button" aria-label={`Rename ${category}`} onClick={() => void rename(customCategory)}><Pencil size={15} /></button><button className="icon-button delete-icon" aria-label={`Delete ${category}`} onClick={() => void remove(customCategory)}><Trash2 size={15} /></button></div>}
      </motion.article>;
    })}</div>
  </div>;
}

function CollectionsPage({ collections, recipes, onSave, onDeleteCollection, notify }: { collections: Collection[]; recipes: Recipe[]; onSave: (collection: Collection) => Promise<boolean>; onDeleteCollection: (id: string) => Promise<boolean>; notify: (message: string) => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = name.trim();
    if (!value) return setError("Give your collection a name.");
    if (collections.some((collection) => collection.name.toLowerCase() === value.toLowerCase())) return setError("You already have a collection with that name.");
    const saved = await onSave({ id: crypto.randomUUID(), name: value, recipeIds: [], createdAt: new Date().toISOString() });
    if (saved) {
      setName("");
      setError("");
      notify("Collection created");
    }
  }
  async function rename(collection: Collection) {
    const value = window.prompt("Choose a new name for this collection:", collection.name)?.trim();
    if (!value || value === collection.name) return;
    if (collections.some((item) => item.id !== collection.id && item.name.toLowerCase() === value.toLowerCase())) return notify("A collection with that name already exists.");
    if (await onSave({ ...collection, name: value })) notify("Collection renamed");
  }
  async function remove(collection: Collection) {
    if (!window.confirm(`Delete “${collection.name}”? The recipes themselves will stay in your cookbook.`)) return;
    if (await onDeleteCollection(collection.id)) notify("Collection deleted");
  }
  return <div className="listing-page">
    <PageHeading eyebrow="A PLACE FOR EVERY CRAVING" title="Your collections" description="Group the recipes you love into little cookbooks of their own." />
    <form className="create-collection" onSubmit={(event) => void create(event)}><span className="create-collection-icon"><BookHeart size={20} /></span><label className="field">Start a new collection<input maxLength={50} value={name} onChange={(event) => { setName(event.target.value); setError(""); }} placeholder="e.g. Sunday suppers" /></label><button className="button button-primary" type="submit"><Plus size={16} /> Create collection</button>{error && <span className="form-error" role="alert">{error}</span>}</form>
    {collections.length ? <div className="collection-grid">{collections.map((collection) => {
      const collectionRecipes = recipes.filter((recipe) => collection.recipeIds.includes(recipe.id));
      const cover = collectionRecipes[0]?.image ?? imageUrl(categoryPhotos.Dinner);
      return <article className="collection-card" key={collection.id}><Link to={`/collections/${collection.id}`} className="collection-cover"><img src={cover} alt="" /><span>{collectionRecipes.length.toString().padStart(2, "0")} RECIPES</span></Link><div className="collection-card-info"><div><Link to={`/collections/${collection.id}`}><h2>{collection.name}</h2></Link><p>{collectionRecipes.length} {collectionRecipes.length === 1 ? "recipe" : "recipes"} collected</p></div><div className="collection-actions"><button className="icon-button" aria-label={`Rename ${collection.name}`} onClick={() => void rename(collection)}><Pencil size={15} /></button><button className="icon-button delete-icon" aria-label={`Delete ${collection.name}`} onClick={() => void remove(collection)}><Trash2 size={15} /></button></div></div></article>;
    })}</div> : <EmptyState title="A cookbook within your cookbook" description="Create a collection for weeknight dinners, birthday bakes, or anything else you like." />}</div>;
}

function CollectionDetail({ collections, recipes, onSave, onDeleteCollection, notify, onFavorite, onDelete, onCollection }: { collections: Collection[]; recipes: Recipe[]; onSave: (collection: Collection) => Promise<boolean>; onDeleteCollection: (id: string) => Promise<boolean>; notify: (message: string) => void; onFavorite: (recipe: Recipe) => void; onDelete: (recipe: Recipe) => void; onCollection: (collectionId: string, recipeId: string) => void }) {
  const { collectionId = "" } = useParams();
  const navigate = useNavigate();
  const collection = collections.find((item) => item.id === collectionId);
  if (!collection) return <EmptyState title="We couldn't find that collection" description="It may have been removed from your cookbook." action={<Link to="/collections" className="button button-quiet">Back to collections</Link>} />;
  const selectedCollection = collection;
  const selected = recipes.filter((recipe) => selectedCollection.recipeIds.includes(recipe.id));
  const unselected = recipes.filter((recipe) => !selectedCollection.recipeIds.includes(recipe.id));
  async function rename() {
    const name = window.prompt("Rename this collection:", selectedCollection.name)?.trim();
    if (!name || name === selectedCollection.name) return;
    if (collections.some((item) => item.id !== selectedCollection.id && item.name.toLowerCase() === name.toLowerCase())) return notify("A collection with that name already exists.");
    if (await onSave({ ...selectedCollection, name })) notify("Collection renamed");
  }
  async function remove() {
    if (window.confirm(`Delete “${selectedCollection.name}”? Recipes in this collection will stay in your cookbook.`) && await onDeleteCollection(selectedCollection.id)) {
      notify("Collection deleted");
      navigate("/collections");
    }
  }
  const cardActions = { collections, onFavorite, onDelete, onCollection };
  return <div className="listing-page">
    <button className="back-link" onClick={() => navigate("/collections")}><ArrowLeft size={15} /> All collections</button>
    <PageHeading eyebrow="YOUR OWN LITTLE COOKBOOK" title={selectedCollection.name} description={`${selected.length} ${selected.length === 1 ? "recipe" : "recipes"} saved in this collection.`} action={<div className="heading-actions"><button className="button button-quiet" onClick={() => void rename()}><Settings2 size={15} /> Rename</button><button className="button button-danger" onClick={() => void remove()}>Delete</button></div>} />
    {unselected.length > 0 && <div className="add-recipes-panel"><span>Add to your collection</span>{unselected.map((recipe) => <button key={recipe.id} onClick={() => void cardActions.onCollection(selectedCollection.id, recipe.id)}><Plus size={14} /> {recipe.title}</button>)}</div>}
    <RecipeGrid recipes={selected} {...cardActions} />
  </div>;
}

function EditorPage({ recipes = [], categories, onSave, notify }: { recipes?: Recipe[]; categories: Category[]; onSave: (recipe: Recipe) => Promise<boolean>; notify: (message: string) => void }) {
  const { recipeId } = useParams();
  const navigate = useNavigate();
  const recipe = recipeId ? recipes.find((item) => item.id === recipeId) : undefined;
  if (recipeId && !recipe) return <EmptyState title="Recipe not found" description="This recipe may have been removed from your cookbook." action={<Link to="/recipes" className="button button-quiet">Back to recipes</Link>} />;
  return <RecipeForm categories={categories} recipe={recipe} onCancel={() => navigate(recipe ? `/recipes/${recipe.id}` : "/recipes")} onSave={async (savedRecipe) => {
    const saved = await onSave(savedRecipe);
    if (saved) {
      notify(recipe ? "Recipe updated" : "Recipe added to your cookbook");
      navigate(`/recipes/${savedRecipe.id}`);
    }
    return saved;
  }} />;
}

function RecipeDetails({ recipes, onFavorite }: { recipes: Recipe[]; onFavorite: (recipe: Recipe) => void; onEdit: () => void }) {
  const { recipeId = "" } = useParams();
  const navigate = useNavigate();
  const recipe = recipes.find((item) => item.id === recipeId);
  const [checked, setChecked] = useState<string[]>([]);
  const [imageFailed, setImageFailed] = useState(false);
  const [servings, setServings] = useState(recipe?.servings ?? 2);
  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings);
      setChecked([]);
    }
  }, [recipe?.id]);
  if (!recipe) return <EmptyState title="Recipe not found" description="This recipe may have been removed from your cookbook." action={<Link to="/recipes" className="button button-quiet">Back to recipes</Link>} />;
  const scale = servings / recipe.servings;
  return <article className="detail-page">
    <button className="back-link" onClick={() => navigate(-1)}><ArrowLeft size={15} /> Back to your recipes</button>
    <div className="detail-hero">
      {recipe.image && !imageFailed ? <img src={recipe.image} alt={recipe.title} onError={() => setImageFailed(true)} /> : <div className="detail-fallback"><CookingPot size={48} /></div>}
      <div className="detail-hero-overlay" />
      <div className="detail-hero-copy"><span className="detail-category">{recipe.category} <i>·</i> {recipe.difficulty}</span><h1>{recipe.title}</h1><p>{recipe.description}</p><div className="detail-actions"><button className={`button ${recipe.isFavorite ? "button-favorite-active" : "button-light"}`} onClick={() => onFavorite(recipe)}><Heart size={16} fill={recipe.isFavorite ? "currentColor" : "none"} /> {recipe.isFavorite ? "In favourites" : "Save favourite"}</button><button className="button button-light" onClick={() => window.print()}><Printer size={15} /> Print recipe</button><Link className="button button-light" to={`/recipes/${recipe.id}/edit`}>Edit recipe</Link></div></div>
    </div>
    <div className="detail-facts"><Fact icon={<Clock3 size={18} />} label="PREP TIME" value={`${recipe.prepTime} min`} /><Fact icon={<CookingPot size={18} />} label="COOK TIME" value={`${recipe.cookTime} min`} /><Fact icon={<Clock3 size={18} />} label="TOTAL TIME" value={`${recipe.prepTime + recipe.cookTime} min`} /><Fact icon={<BookOpen size={18} />} label="DIFFICULTY" value={recipe.difficulty} /></div>
    <div className="detail-content">
      <section className="ingredients-panel"><div className="detail-section-title"><div><p className="eyebrow">WHAT YOU'LL NEED</p><h2>Ingredients</h2></div><label className="servings-control">Serves <button aria-label="Decrease servings" disabled={servings <= 1} onClick={() => setServings((value) => Math.max(1, value - 1))}>−</button><b>{servings}</b><button aria-label="Increase servings" onClick={() => setServings((value) => value + 1)}>+</button></label></div><p className="check-hint">Tap an ingredient as you go</p><ul className="checklist">{recipe.ingredients.map((item) => {
        const done = checked.includes(item.id);
        return <li key={item.id}><label className={done ? "checked" : ""}><input type="checkbox" checked={done} onChange={() => setChecked((current) => done ? current.filter((id) => id !== item.id) : [...current, item.id])} /><span className="checkmark"><Check size={13} /></span><span><b>{formatQuantity(item.quantity, scale)}</b> {item.name}</span></label></li>;
      })}</ul>{recipe.tags.length > 0 && <div className="tag-list">{recipe.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>}</section>
      <section className="method-panel"><p className="eyebrow">A LITTLE PATIENCE, A LOT OF LOVE</p><h2>Let's make it</h2><div className="instructions-list">{recipe.instructions.map((step, index) => <div className="instruction-step" key={step.id}><span>{String(index + 1).padStart(2, "0")}</span><p>{step.instruction}</p></div>)}</div><div className="prep-checklist"><h3>Your cooking checklist</h3>{["Gather and prep your ingredients", "Set out the tools and pans you'll need", "Take a breath and enjoy the process"].map((item) => <label key={item}><input type="checkbox" /><span>{item}</span></label>)}</div></section>
    </div>
  </article>;
}

function formatQuantity(quantity: string, scale: number) {
  const match = quantity.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (!match || scale === 1) return quantity;
  const value = Number(match[1]) * scale;
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${formatted}${match[2]}`;
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="detail-fact"><span className="fact-icon">{icon}</span><span><small>{label}</small><b>{value}</b></span></div>;
}

function SettingsPage({ snapshot, onSettings, onReplace, onReset, notify }: { snapshot: ReturnType<typeof useCookbook>; onSettings: (settings: ApplicationSettings) => Promise<boolean>; onReplace: (snapshot: CookbookSnapshot) => Promise<boolean>; onReset: () => Promise<boolean>; notify: (message: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  function exportData() {
    const blob = new Blob([JSON.stringify({ recipes: snapshot.recipes, collections: snapshot.collections, settings: snapshot.settings }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `little-thyme-cookbook-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Cookbook exported");
  }
  async function importData(file?: File) {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isSnapshot(parsed)) throw new Error("That file doesn't look like a Recipe Collector cookbook. Check that it is a valid export.");
      if (!window.confirm(`Import ${parsed.recipes.length} recipes and ${parsed.collections.length} collections? This will replace your current cookbook.`)) return;
      if (await onReplace(parsed)) notify("Cookbook imported");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The file could not be imported.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }
  async function clearRecipes() {
    if (!window.confirm("Clear all recipes and favourites? Collections and settings will be kept. This cannot be undone, so export a backup first if you need one.")) return;
    const empty = { ...snapshot, recipes: [], collections: snapshot.collections.map((item) => ({ ...item, recipeIds: [] })) };
    if (await onReplace(empty)) notify("Recipes cleared");
  }
  async function resetSamples() {
    if (!window.confirm("Restore the starter cookbook? This replaces your recipes, collections, and preferences with the eight sample recipes.")) return;
    if (await onReset()) notify("Starter cookbook restored");
  }
  return <div className="settings-page"><PageHeading eyebrow="MAKE IT FEEL LIKE YOURS" title="Settings" description="A few small things to make your cookbook feel right at home." />
    <section className="settings-section"><div className="settings-section-heading"><span className="settings-icon"><Sparkles size={18} /></span><div><h2>Make yourself at home</h2><p>Your cookbook, the way you like it.</p></div></div><div className="setting-row"><div><b>Appearance</b><small>Choose the feel of your kitchen</small></div><label className="theme-switch"><span>Light</span><input type="checkbox" checked={snapshot.settings.theme === "dark"} onChange={(event) => {
      void onSettings({ theme: event.target.checked ? "dark" : "light" }).then((saved) => saved && notify(`${event.target.checked ? "Dark" : "Light"} mode enabled`));
    }} /><span className="switch-track" /><span>Dark</span></label></div></section>
    <section className="settings-section"><div className="settings-section-heading"><span className="settings-icon"><BookOpen size={18} /></span><div><h2>Your cookbook</h2><p>Your recipes stay yours, always.</p></div></div><div className="setting-row"><div><b>Storage</b><small>{snapshot.mode === "local" ? "Saved in this browser on this device." : "Synced with your Supabase account."}</small></div><span className="storage-pill"><span />{snapshot.mode === "local" ? "Local storage" : "Supabase"}</span></div><div className="setting-row"><div><b>Recipes saved</b><small>{snapshot.recipes.length} recipes · {snapshot.collections.length} collections</small></div><span className="setting-value">{snapshot.recipes.length.toString().padStart(2, "0")}</span></div></section>
    <section className="settings-section"><div className="settings-section-heading"><span className="settings-icon"><Download size={18} /></span><div><h2>Take your cookbook with you</h2><p>Export a backup or bring your recipes in from a file.</p></div></div><div className="setting-row"><div><b>Export cookbook</b><small>Download recipes, collections, and preferences as JSON.</small></div><button className="button button-quiet" onClick={exportData}><Download size={15} /> Export JSON</button></div><div className="setting-row"><div><b>Import cookbook</b><small>Choose a Recipe Collector JSON export to restore.</small></div><button className="button button-quiet" onClick={() => inputRef.current?.click()}>Choose file <ArrowRight size={15} /></button><input ref={inputRef} type="file" accept="application/json,.json" hidden onChange={(event) => void importData(event.target.files?.[0])} /></div></section>
    <section className="settings-section danger-zone"><div className="settings-section-heading"><span className="settings-icon danger"><X size={18} /></span><div><h2>A fresh start</h2><p>Careful now — these actions can't be undone.</p></div></div><div className="setting-row"><div><b>Clear all recipes</b><small>Remove recipes and empty your collections.</small></div><button className="button button-danger" onClick={() => void clearRecipes()}>Clear recipes</button></div><div className="setting-row"><div><b>Reset sample cookbook</b><small>Start fresh with eight lovely starter recipes.</small></div><button className="button button-danger" onClick={() => void resetSamples()}>Reset sample data</button></div></section>
    <section className="about-card"><span className="brand-symbol"><CookingPot size={19} /></span><div><p className="eyebrow">A LITTLE NOTE</p><h2>Made for recipes worth remembering.</h2><p>Recipe Collector is your personal digital cookbook — a calm, cosy home for all the good things you make.</p><small>RECIPE COLLECTOR · VERSION 1.0</small></div></section>
  </div>;
}

function NotFound() {
  return <EmptyState title="This page isn't on the menu" description="Let's get you back to your kitchen." action={<Link to="/" className="button button-primary">Back to dashboard <ArrowRight size={15} /></Link>} />;
}

export default function App() {
  return <BrowserRouter><AppShell /></BrowserRouter>;
}
