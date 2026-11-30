import { useCallback, useEffect, useState } from "react";
import { INITIAL_SNAPSHOT } from "../data/sampleRecipes";
import { normalizeSnapshot } from "../services/storage";
import { storage } from "../services/storage";
import { CATEGORIES, type ApplicationSettings, type Collection, type CustomCategory, type CookbookSnapshot, type Recipe } from "../types";

export function useCookbook() {
  const [snapshot, setSnapshot] = useState<CookbookSnapshot>(INITIAL_SNAPSHOT);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    storage.load().then((loaded) => {
      if (active) {
        setSnapshot(loaded);
        setReady(true);
      }
    }).catch((loadError: unknown) => {
      if (active) {
        setError(loadError instanceof Error ? loadError.message : "Could not load your cookbook.");
        setReady(true);
      }
    });
    return () => { active = false; };
  }, []);

  const commit = useCallback(async (next: CookbookSnapshot) => {
    try {
      await storage.save(next);
      setSnapshot(next);
      setError("");
      return true;
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Could not save your changes.";
      setError(message);
      return false;
    }
  }, []);

  const saveRecipe = useCallback(async (recipe: Recipe) => {
    const exists = snapshot.recipes.some((item) => item.id === recipe.id);
    const duplicate = snapshot.recipes.find((item) => item.id !== recipe.id && item.title.trim().toLowerCase() === recipe.title.trim().toLowerCase());
    if (duplicate) {
      setError(`A recipe named “${duplicate.title}” is already in your cookbook.`);
      return false;
    }
    const next = {
      ...snapshot,
      recipes: exists
        ? snapshot.recipes.map((item) => item.id === recipe.id ? recipe : item)
        : [recipe, ...snapshot.recipes],
    };
    return commit(next);
  }, [commit, snapshot]);

  const deleteRecipe = useCallback(async (id: string) => {
    const next: CookbookSnapshot = {
      ...snapshot,
      recipes: snapshot.recipes.filter((recipe) => recipe.id !== id),
      collections: snapshot.collections.map((collection) => ({
        ...collection,
        recipeIds: collection.recipeIds.filter((recipeId) => recipeId !== id),
      })),
    };
    return commit(next);
  }, [commit, snapshot]);

  const toggleFavorite = useCallback(async (recipe: Recipe) => (
    saveRecipe({ ...recipe, isFavorite: !recipe.isFavorite, updatedAt: new Date().toISOString() })
  ), [saveRecipe]);

  const saveCollection = useCallback(async (collection: Collection) => {
    const exists = snapshot.collections.some((item) => item.id === collection.id);
    const next = {
      ...snapshot,
      collections: exists
        ? snapshot.collections.map((item) => item.id === collection.id ? collection : item)
        : [collection, ...snapshot.collections],
    };
    return commit(next);
  }, [commit, snapshot]);

  const deleteCollection = useCallback(async (id: string) => (
    commit({ ...snapshot, collections: snapshot.collections.filter((item) => item.id !== id) })
  ), [commit, snapshot]);

  const saveCategory = useCallback(async (category: CustomCategory) => {
    const categories = snapshot.customCategories ?? [];
    const name = category.name.trim();
    if (!name) {
      setError("A category name is required.");
      return false;
    }
    const duplicate = ["All", "Any", ...CATEGORIES, ...categories.filter((item) => item.id !== category.id).map((item) => item.name)]
      .some((item) => item.toLowerCase() === name.toLowerCase());
    if (duplicate) {
      setError(`A category named “${name}” already exists.`);
      return false;
    }
    const existingCategory = categories.find((item) => item.id === category.id);
    const savedCategory = { ...category, name };
    const next: CookbookSnapshot = {
      ...snapshot,
      customCategories: categories.some((item) => item.id === category.id)
        ? categories.map((item) => item.id === category.id ? savedCategory : item)
        : [...categories, savedCategory],
      recipes: snapshot.recipes.map((recipe) => existingCategory && recipe.category === existingCategory.name && name !== existingCategory.name
        ? { ...recipe, category: name, updatedAt: new Date().toISOString() }
        : recipe),
    };
    return commit(next);
  }, [commit, snapshot]);

  const deleteCategory = useCallback(async (id: string) => {
    const categories = snapshot.customCategories ?? [];
    const category = categories.find((item) => item.id === id);
    if (!category) {
      setError("That category is no longer available.");
      return false;
    }
    const updatedAt = new Date().toISOString();
    const next: CookbookSnapshot = {
      ...snapshot,
      customCategories: categories.filter((item) => item.id !== id),
      recipes: snapshot.recipes.map((recipe) => recipe.category === category.name
        ? { ...recipe, category: "Dinner", updatedAt }
        : recipe),
    };
    return commit(next);
  }, [commit, snapshot]);

  const updateSettings = useCallback(async (settings: ApplicationSettings) => (
    commit({ ...snapshot, settings })
  ), [commit, snapshot]);

  const replaceSnapshot = useCallback(async (next: CookbookSnapshot) => commit(normalizeSnapshot(next)), [commit]);
  const reset = useCallback(async () => commit(INITIAL_SNAPSHOT), [commit]);

  return {
    ...snapshot,
    ready,
    error,
    mode: storage.mode,
    saveRecipe,
    deleteRecipe,
    toggleFavorite,
    saveCollection,
    deleteCollection,
    saveCategory,
    deleteCategory,
    updateSettings,
    replaceSnapshot,
    reset,
  };
}
