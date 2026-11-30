import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { storage } from "../services/storage";
import { DIFFICULTIES, type Category, type Ingredient, type Recipe, type RecipeStep } from "../types";

interface RecipeFormProps {
  categories: Category[];
  recipe?: Recipe;
  onSave: (recipe: Recipe) => Promise<boolean>;
  onCancel: () => void;
}

const newIngredient = (): Ingredient => ({ id: crypto.randomUUID(), quantity: "", name: "" });
const newStep = (): RecipeStep => ({ id: crypto.randomUUID(), instruction: "" });

export default function RecipeForm({ categories, recipe, onSave, onCancel }: RecipeFormProps) {
  const [form, setForm] = useState(() => recipe ? {
    ...recipe,
    ingredients: recipe.ingredients.map((item) => ({ ...item })),
    instructions: recipe.instructions.map((step) => ({ ...step })),
  } : {
    id: crypto.randomUUID(),
    title: "",
    description: "",
    image: "",
    ingredients: [newIngredient()],
    instructions: [newStep()],
    prepTime: 10,
    cookTime: 20,
    servings: 2,
    category: "Dinner" as Recipe["category"],
    difficulty: "Easy" as Recipe["difficulty"],
    tags: [],
    isFavorite: false,
    isSample: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  const [tagText, setTagText] = useState(recipe?.tags.join(", ") ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateIngredient(id: string, key: "quantity" | "name", value: string) {
    update("ingredients", form.ingredients.map((item) => item.id === id ? { ...item, [key]: value } : item));
  }

  function updateStep(id: string, instruction: string) {
    update("instructions", form.instructions.map((step) => step.id === id ? { ...step, instruction } : step));
  }

  async function uploadImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    const maxSize = storage.mode === "local" ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`Images must be ${storage.mode === "local" ? "2" : "5"} MB or smaller in ${storage.mode === "local" ? "LocalStorage" : "Supabase"} mode.`);
      return;
    }
    setUploading(true);
    setError("");
    try {
      update("image", await storage.uploadImage(file));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The image could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ingredients = form.ingredients.filter((item) => item.name.trim() && (item.quantity.trim() || item.name.trim()));
    const instructions = form.instructions.filter((step) => step.instruction.trim());
    if (ingredients.length === 0 || instructions.length === 0) {
      setError("Add at least one ingredient and one cooking step.");
      return;
    }
    if (![form.prepTime, form.cookTime, form.servings].every((value) => Number.isInteger(value) && value >= 0) || form.servings < 1) {
      setError("Times must be zero or more, and servings must be at least one.");
      return;
    }
    setSaving(true);
    setError("");
    const saved = await onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      ingredients: ingredients.map((item) => ({ ...item, quantity: item.quantity.trim(), name: item.name.trim() })),
      instructions: instructions.map((step) => ({ ...step, instruction: step.instruction.trim() })),
      tags: tagText.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 12),
      updatedAt: new Date().toISOString(),
    });
    if (!saved) setError("Your recipe could not be saved. Check the storage warning and try again.");
    setSaving(false);
  }

  return (
    <div className="form-page">
      <div className="page-heading form-page-heading">
        <div><p className="eyebrow">{recipe ? "MAKE IT YOUR OWN" : "A NEW FAVOURITE"}</p><h1>{recipe ? "Edit recipe" : "Add a recipe"}</h1><p>Keep all the little details that make this one worth making again.</p></div>
        <button className="button button-quiet" type="button" onClick={onCancel}><X size={16} /> Cancel</button>
      </div>
      <form className="recipe-editor" onSubmit={submit}>
        <div className="editor-main">
          <section className="editor-section">
            <p className="eyebrow">THE GOOD STUFF</p>
            <label className="field">Recipe title<input required maxLength={100} value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Sunday tomato pasta" /></label>
            <label className="field">A little about it<textarea maxLength={500} rows={3} value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="What makes this one special?" /></label>
            <label className="field">Photo URL <span className="optional">(or choose an image below)</span><input type="url" value={form.image.startsWith("data:") ? "" : form.image} onChange={(event) => update("image", event.target.value)} placeholder="https://…" /></label>
            <label className="upload-area">
              <ImagePlus size={19} /><span>{uploading ? "Uploading image…" : "Upload a recipe image"}</span>              <small>JPG, PNG, or WebP · up to {storage.mode === "local" ? "2" : "5"} MB</small>
              <input type="file" accept="image/*" disabled={uploading} onChange={(event) => { void uploadImage(event.target.files?.[0]); event.target.value = ""; }} />
            </label>
            {form.image && <img className="editor-image-preview" src={form.image} alt="Recipe preview" />}
          </section>
          <section className="editor-section">
            <div className="editor-section-heading"><div><p className="eyebrow">GATHER YOUR INGREDIENTS</p><h2>Ingredients</h2></div><button className="button button-quiet button-small" type="button" onClick={() => update("ingredients", [...form.ingredients, newIngredient()])}><Plus size={15} /> Add ingredient</button></div>
            <div className="dynamic-list">{form.ingredients.map((item, index) => <div className="dynamic-row ingredient-row" key={item.id}>
              <span className="row-index">{String(index + 1).padStart(2, "0")}</span>
              <input aria-label={`Ingredient ${index + 1} quantity`} value={item.quantity} onChange={(event) => updateIngredient(item.id, "quantity", event.target.value)} placeholder="Amount" />
              <input aria-label={`Ingredient ${index + 1} name`} value={item.name} onChange={(event) => updateIngredient(item.id, "name", event.target.value)} placeholder="Ingredient" />
              <button type="button" className="icon-button delete-icon" aria-label={`Remove ingredient ${index + 1}`} disabled={form.ingredients.length <= 1} onClick={() => update("ingredients", form.ingredients.filter((entry) => entry.id !== item.id))}><Trash2 size={16} /></button>
            </div>)}</div>
          </section>
          <section className="editor-section">
            <div className="editor-section-heading"><div><p className="eyebrow">HOW IT COMES TOGETHER</p><h2>Method</h2></div><button className="button button-quiet button-small" type="button" onClick={() => update("instructions", [...form.instructions, newStep()])}><Plus size={15} /> Add step</button></div>
            <div className="dynamic-list">{form.instructions.map((step, index) => <div className="dynamic-row step-row" key={step.id}>
              <span className="row-index">{String(index + 1).padStart(2, "0")}</span>
              <textarea aria-label={`Cooking step ${index + 1}`} rows={2} value={step.instruction} onChange={(event) => updateStep(step.id, event.target.value)} placeholder="Describe this step…" />
              <button type="button" className="icon-button delete-icon" aria-label={`Remove step ${index + 1}`} disabled={form.instructions.length <= 1} onClick={() => update("instructions", form.instructions.filter((entry) => entry.id !== step.id))}><Trash2 size={16} /></button>
            </div>)}</div>
          </section>
        </div>
        <aside className="editor-aside">
          <section className="editor-section">
            <p className="eyebrow">THE DETAILS</p>
            <label className="field">Category<select value={form.category} onChange={(event) => update("category", event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="field">Difficulty<select value={form.difficulty} onChange={(event) => update("difficulty", event.target.value as Recipe["difficulty"])}>{DIFFICULTIES.map((difficulty) => <option key={difficulty}>{difficulty}</option>)}</select></label>
            <div className="field-row">
              <label className="field">Prep <span className="optional">min</span><input type="number" min={0} step={1} value={form.prepTime} onChange={(event) => update("prepTime", Number(event.target.value))} /></label>
              <label className="field">Cook <span className="optional">min</span><input type="number" min={0} step={1} value={form.cookTime} onChange={(event) => update("cookTime", Number(event.target.value))} /></label>
            </div>
            <label className="field">Servings<input type="number" min={1} step={1} value={form.servings} onChange={(event) => update("servings", Number(event.target.value))} /></label>
            <label className="field">Tags <span className="optional">(separate with commas)</span><input value={tagText} onChange={(event) => setTagText(event.target.value)} placeholder="quick, family, vegetarian" /></label>
            <label className="favorite-check"><input type="checkbox" checked={form.isFavorite} onChange={(event) => update("isFavorite", event.target.checked)} /><span>Save this as a favourite</span></label>
          </section>
          <div className="editor-submit">
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary button-wide" disabled={saving || uploading}>{saving ? "Saving…" : recipe ? "Save changes" : "Save to my cookbook"} <Plus size={17} /></button>
          </div>
        </aside>
      </form>
    </div>
  );
}
