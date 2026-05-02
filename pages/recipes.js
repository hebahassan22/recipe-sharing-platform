import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
} from "firebase/firestore";
import { db, auth } from "@/firebase/firebaseConfig";
import Image from "next/image";
import styles from "../styles/Recipes.module.css";
import CategoryButtons from "@/components/CategoryButtons";
import FavoriteIcon from "@mui/icons-material/Favorite";
import Navbar from "@/components/Navbar"; // ✅ Added this

export default function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [user, setUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [likedRecipes, setLikedRecipes] = useState({});
  const [savedRecipesMap, setSavedRecipesMap] = useState({});
  const router = useRouter();

  // Load recipes and user info
  useEffect(() => {
    const fetchAll = async () => {
      const querySnapshot = await getDocs(collection(db, "recipes"));
      const recipesList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRecipes(recipesList);
      setFilteredRecipes(recipesList);
    };

    fetchAll();

    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          const liked = data.likedRecipes || [];
          const saved = data.savedRecipes || [];

          const likedMap = {};
          liked.forEach((id) => (likedMap[id] = true));

          const savedMap = {};
          saved.forEach((id) => (savedMap[id] = true));

          setLikedRecipes(likedMap);
          setSavedRecipesMap(savedMap);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Filter recipes
  useEffect(() => {
    const filtered = recipes.filter((recipe) => {
      const matchCategory =
        selectedCategory === "All" ||
        recipe.category?.toLowerCase() === selectedCategory.toLowerCase();

      const matchSearch =
        recipe.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recipe.ingredients?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchCategory && matchSearch;
    });
    setFilteredRecipes(filtered);
  }, [searchTerm, selectedCategory, recipes]);

  // Like handler
  const handleLikeRecipe = async (recipeId) => {
    if (!user) return router.push("/login");

    const userRef = doc(db, "users", user.uid);
    const isLiked = likedRecipes[recipeId];

    await updateDoc(userRef, {
      likedRecipes: isLiked ? arrayRemove(recipeId) : arrayUnion(recipeId),
    });

    setLikedRecipes((prev) => ({
      ...prev,
      [recipeId]: !prev[recipeId],
    }));
  };

  // Save handler
  const handleSaveRecipe = async (recipeId) => {
    if (!user) return router.push("/login");

    const userRef = doc(db, "users", user.uid);
    const isSaved = savedRecipesMap[recipeId];

    await updateDoc(userRef, {
      savedRecipes: isSaved ? arrayRemove(recipeId) : arrayUnion(recipeId),
    });

    setSavedRecipesMap((prev) => ({
      ...prev,
      [recipeId]: !prev[recipeId],
    }));
  };

  return (
    <>
      <Navbar /> {/* ✅ Navbar only on recipe page */}
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>🍽 DISCOVER DELICIOUS RECIPES</h2>
        </div>

        <CategoryButtons
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <div className={styles.buttonSearchContainer}>
          {user && (
            <div className={styles.buttonGroup}>
              <button
                className={styles.addRecipeButton}
                onClick={() => router.push("/addRecipe")}
              >
                ➕ Add Recipe
              </button>
              <button
                className={styles.profileButton}
                onClick={() => router.push("/profile")}
              >
                👤 View Profile
              </button>
            </div>
          )}
          <input
            type="text"
            className={styles.searchBar}
            placeholder="🔍 Search recipes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className={styles.recipeGrid}>
          {filteredRecipes.length > 0 ? (
            filteredRecipes.map((recipe) => (
              <div key={recipe.id} className={styles.recipeCard}>
                <div className={styles.imageWrapper}>
                  <Image
                    src={recipe.imageUrl || "/default-image.jpg"}
                    alt={recipe.title}
                    width={250}
                    height={180}
                    className={styles.recipeImage}
                    unoptimized
                  />
                </div>
                <h3 className={styles.recipeTitle}>{recipe.title}</h3>

                <div className={styles.buttonGroup}>
                  <button
                    className={styles.viewButton}
                    onClick={() => router.push(`/recipe/${recipe.id}`)}
                  >
                    View Recipe
                  </button>

                  {user && (
                    <>
                  <button
                    className={styles.saveButton}
                    onClick={() => handleSaveRecipe(recipe.id)}
                  >
                    {savedRecipesMap[recipe.id] ? "✔ Saved" : "⭐ Save Recipe"}
                  </button>

                  <div
                    className={styles.likeIconContainer}
                    onClick={() => handleLikeRecipe(recipe.id)}
                  >
                    <FavoriteIcon
                      fontSize="large"
                      className={styles.likeIcon}
                      style={{
                        color: likedRecipes[recipe.id] ? "red" : "gray",
                      }}
                    />
                  </div>
                  </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className={styles.noResults}>No recipes found. Try a new search.</p>
          )}
        </div>
      </div>
    </>
  );
}
