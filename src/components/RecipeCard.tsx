import { motion } from "framer-motion";
import { ArrowUpRight, Clock3, Heart, Layers3, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Collection, Recipe } from "../types";

interface RecipeCardProps {
  recipe: Recipe;
  collections: Collection[];
  onFavorite: (recipe: Recipe) => void;
  onDelete: (recipe: Recipe) => void;
  onCollection: (collectionId: string, recipeId: string) => void;
  layout?: "grid" | "list";
}

export default function RecipeCard({ recipe, collections, onFavorite, onDelete, onCollection, layout = "grid" }: RecipeCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [collectionId, setCollectionId] = useState("");
  return (
    <motion.article className={`recipe-card ${layout === "list" ? "recipe-card-list" : ""}`} layout whileHover={{ y: -3 }} transition={{ duration: 0.18 }}>
      <Link to={`/recipes/${recipe.id}`} className="recipe-card-image" aria-label={`View ${recipe.title}`}>
        {!imageFailed && recipe.image
          ? <img src={recipe.image} alt={recipe.title} loading="lazy" onError={() => setImageFailed(true)} />
          : <div className="image-fallback"><span>Made to be savoured</span></div>}
        <span className="image-category">{recipe.category}</span>
        <span className={`difficulty difficulty-${recipe.difficulty.toLowerCase()}`}>{recipe.difficulty}</span>
      </Link>
      <div className="recipe-card-body">
        <div className="card-title-row">
          <div className="card-title-content">
            <p className="card-kicker">{recipe.isSample ? "FROM THE STARTER COOKBOOK" : "IN YOUR COOKBOOK"}</p>
            <Link to={`/recipes/${recipe.id}`} className="recipe-card-title">{recipe.title}</Link>
          </div>
          <button type="button" className={`icon-button heart-button ${recipe.isFavorite ? "active" : ""}`} onClick={() => onFavorite(recipe)} aria-label={recipe.isFavorite ? `Remove ${recipe.title} from favourites` : `Add ${recipe.title} to favourites`} aria-pressed={recipe.isFavorite}>
            <Heart size={18} fill={recipe.isFavorite ? "currentColor" : "none"} />
          </button>
        </div>
        <p className="recipe-card-description">{recipe.description || "A lovely addition to your personal cookbook."}</p>
        <div className="recipe-card-meta"><span><Clock3 size={15} /> {recipe.prepTime + recipe.cookTime} min</span><span>{recipe.servings} servings</span></div>
        <div className="recipe-card-footer">
          <Link className="card-view-link" to={`/recipes/${recipe.id}`}>View recipe <ArrowUpRight size={15} /></Link>
          <div className="card-tools">
            {collections.length > 0 && (
              <label className="collection-quick-add">
                <Layers3 size={16} aria-hidden="true" />
                <select aria-label={`Add ${recipe.title} to a collection`} value={collectionId} onChange={(event) => {
                  if (event.target.value) onCollection(event.target.value, recipe.id);
                  setCollectionId("");
                }}>
                  <option value="">Collection</option>
                  {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
                </select>
              </label>
            )}
            <Link className="icon-button" to={`/recipes/${recipe.id}/edit`} aria-label={`Edit ${recipe.title}`}><Pencil size={16} /></Link>
            <button className="icon-button delete-icon" type="button" onClick={() => onDelete(recipe)} aria-label={`Delete ${recipe.title}`}><Trash2 size={16} /></button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
