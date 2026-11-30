import { useCallback, useEffect, useState } from "react";
import { INITIAL_SNAPSHOT } from "../data/sampleRecipes";
import { storage } from "../services/storage";
import type { ApplicationSettings, Collection, CookbookSnapshot, Recipe } from "../types";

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

  const updateSettings = useCallback(async (settings: ApplicationSettings) => (
    commit({ ...snapshot, settings })
  ), [commit, snapshot]);

  const replaceSnapshot = useCallback(async (next: CookbookSnapshot) => commit(next), [commit]);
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
    updateSettings,
    replaceSnapshot,
    reset,
  };
}
