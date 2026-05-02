import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { auth, db } from "@/firebase/firebaseConfig";
import {
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import styles from "../../styles/AddRecipe.module.css";

export default function EditRecipe() {
  const router = useRouter();
  const { id } = router.query;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("All");
  const [ingredients, setIngredients] = useState("");
  const [instructions, setInstructions] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecipe = async () => {
      if (!id || !auth.currentUser) return;

      try {
        const docRef = doc(db, "recipes", id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          setError("Recipe not found.");
          return;
        }

        const data = docSnap.data();

        if (data.authorId !== auth.currentUser.uid) {
          setError("Unauthorized access.");
          return;
        }

        setTitle(data.title || "");
        setCategory(data.category || "All");
        setIngredients(data.ingredients || "");
        setInstructions(data.instructions || "");
        setImageUrl(data.imageUrl || "");
      } catch (err) {
        console.error("Failed to fetch recipe:", err);
        setError("Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const recipeRef = doc(db, "recipes", id);
      await updateDoc(recipeRef, {
        title,
        category,
        ingredients,
        instructions,
      });

      alert("Recipe updated successfully!");
      router.push("/profile");
    } catch (err) {
      console.error("Error updating recipe:", err);
      setError("Failed to update recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.container}>
        <h2 className={styles.title}>✏️ Edit Recipe</h2>
        {loading ? (
          <p>Loading recipe...</p>
        ) : error ? (
          <p className={styles.error}>{error}</p>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <label className={styles.label}>Recipe Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={styles.input}
              required
            />

            <label className={styles.label}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={styles.select}
            >
              <option value="All">All</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Gluten-Free">Gluten-Free</option>
              <option value="Dairy-Free">Dairy-Free</option>
            </select>

            <label className={styles.label}>Ingredients</label>
            <textarea
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              className={styles.textarea}
              required
            />

            <label className={styles.label}>Instructions</label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className={styles.textarea}
              required
            />

            <p className={styles.infoText}>
              <strong>Note:</strong> Image cannot be edited.
            </p>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Recipe"
                className={styles.previewImage}
                style={{ maxWidth: "100%", borderRadius: "8px", marginTop: "1rem" }}
              />
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Recipe"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
