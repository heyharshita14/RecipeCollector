import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_SNAPSHOT } from "../data/sampleRecipes";
import { CATEGORIES, DIFFICULTIES, type BuiltInCategory, type CookbookSnapshot } from "../types";

const STORAGE_KEY = "recipe-collector-cookbook-v1";

export interface StorageService {
  mode: "local" | "supabase";
  load(): Promise<CookbookSnapshot>;
  save(snapshot: CookbookSnapshot): Promise<void>;
  uploadImage(file: File): Promise<string>;
}

function createLocalStorageService(): StorageService {
  return {
    mode: "local",
    async load() {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === null) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SNAPSHOT));
        return INITIAL_SNAPSHOT;
      }
      const value: unknown = JSON.parse(saved);
      if (!isSnapshot(value)) throw new Error("Saved cookbook data is invalid. Export or clear browser storage to recover.");
      return normalizeSnapshot(value);
    },
    async save(snapshot) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeSnapshot(snapshot)));
    },
    async uploadImage(file) {
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected image."));
        reader.onerror = () => reject(new Error("Could not read the selected image."));
        reader.readAsDataURL(file);
      });
    },
  };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
let supabase: SupabaseClient | undefined;
if (supabaseUrl && supabaseKey) supabase = createClient(supabaseUrl, supabaseKey);

async function ensureUser(client: SupabaseClient): Promise<string> {
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (sessionData.session?.user.id) return sessionData.session.user.id;
  const { data, error } = await client.auth.signInAnonymously();
  if (error) throw new Error(`Could not start a Supabase session: ${error.message}`);
  if (!data.user) throw new Error("Supabase did not return a user session.");
  return data.user.id;
}

function createSupabaseStorageService(client: SupabaseClient): StorageService {
  let userId: string | undefined;
  const getUserId = async () => userId ?? (userId = await ensureUser(client));
  return {
    mode: "supabase",
    async load() {
      const id = await getUserId();
      const { data, error } = await client.from("cookbook_state").select("data").eq("user_id", id).maybeSingle();
      if (error) throw new Error(`Could not load your Supabase cookbook: ${error.message}`);
      if (!data) {
        const { error: saveError } = await client.from("cookbook_state").upsert({ user_id: id, data: INITIAL_SNAPSHOT });
        if (saveError) throw new Error(`Could not initialize your Supabase cookbook: ${saveError.message}`);
        return INITIAL_SNAPSHOT;
      }
      if (!isSnapshot(data.data)) throw new Error("The Supabase cookbook record has an invalid format.");
      return normalizeSnapshot(data.data);
    },
    async save(snapshot) {
      const id = await getUserId();
      const { error } = await client.from("cookbook_state").upsert({ user_id: id, data: normalizeSnapshot(snapshot), updated_at: new Date().toISOString() });
      if (error) throw new Error(`Could not save your Supabase cookbook: ${error.message}`);
    },
    async uploadImage(file) {
      const id = await getUserId();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${id}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await client.storage.from("recipe-images").upload(path, file, { upsert: false, contentType: file.type });
      if (error) throw new Error(`Could not upload the image: ${error.message}`);
      const { data } = client.storage.from("recipe-images").getPublicUrl(path);
      return data.publicUrl;
    },
  };
}

export function isSnapshot(value: unknown): value is CookbookSnapshot {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CookbookSnapshot>;
  if (candidate.customCategories !== undefined && (!Array.isArray(candidate.customCategories)
    || !candidate.customCategories.every((category) => category && typeof category.id === "string" && category.id.length > 0 && typeof category.name === "string" && category.name.trim().length > 0 && typeof category.createdAt === "string"))) return false;
  const customCategories = candidate.customCategories ?? [];
  const categoryNames = new Set(["all", "any", ...CATEGORIES.map((category) => category.toLowerCase())]);
  const categoryIds = new Set<string>();
  for (const category of customCategories) {
    const normalizedName = category.name.trim().toLowerCase();
    if (categoryNames.has(normalizedName) || categoryIds.has(category.id)) return false;
    categoryNames.add(normalizedName);
    categoryIds.add(category.id);
  }
  const validCategory = (category: unknown) => typeof category === "string"
    && (CATEGORIES.includes(category as BuiltInCategory) || customCategories.some((customCategory) => customCategory.name === category));
  const validRecipe = (recipe: unknown) => {
    if (!recipe || typeof recipe !== "object") return false;
    const item = recipe as Partial<CookbookSnapshot["recipes"][number]>;
    return typeof item.id === "string"
      && typeof item.title === "string"
      && typeof item.description === "string"
      && typeof item.image === "string"
      && typeof item.prepTime === "number" && Number.isInteger(item.prepTime) && item.prepTime >= 0
      && typeof item.cookTime === "number" && Number.isInteger(item.cookTime) && item.cookTime >= 0
      && typeof item.servings === "number" && Number.isInteger(item.servings) && item.servings > 0
      && validCategory(item.category)
      && DIFFICULTIES.includes(item.difficulty as (typeof DIFFICULTIES)[number])
      && Array.isArray(item.ingredients) && item.ingredients.every((ingredient) => ingredient && typeof ingredient.id === "string" && typeof ingredient.quantity === "string" && typeof ingredient.name === "string")
      && Array.isArray(item.instructions) && item.instructions.every((step) => step && typeof step.id === "string" && typeof step.instruction === "string")
      && Array.isArray(item.tags) && item.tags.every((tag) => typeof tag === "string")
      && typeof item.isFavorite === "boolean"
      && typeof item.isSample === "boolean"
      && typeof item.createdAt === "string"
      && typeof item.updatedAt === "string";
  };
  return Array.isArray(candidate.recipes)
    && candidate.recipes.every(validRecipe)
    && Array.isArray(candidate.collections)
    && candidate.collections.every((collection) => collection && typeof collection.id === "string" && typeof collection.name === "string" && typeof collection.createdAt === "string" && Array.isArray(collection.recipeIds) && collection.recipeIds.every((id) => typeof id === "string"))
    && !!candidate.settings
    && (candidate.settings.theme === "light" || candidate.settings.theme === "dark");
}

export function normalizeSnapshot(snapshot: CookbookSnapshot): CookbookSnapshot {
  return { ...snapshot, customCategories: snapshot.customCategories ?? [] };
}

export const storage: StorageService = supabase ? createSupabaseStorageService(supabase) : createLocalStorageService();
