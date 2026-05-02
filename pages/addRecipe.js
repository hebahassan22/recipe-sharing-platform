import { useState } from "react";
import { useRouter } from "next/router";
import { auth, db } from "@/firebase/firebaseConfig";
import { collection, addDoc, doc, updateDoc, arrayUnion, serverTimestamp } from "firebase/firestore";
import styles from "../styles/AddRecipe.module.css";

export default function AddRecipe() {
  const [title, setTitle] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [instructions, setInstructions] = useState("");
  const [category, setCategory] = useState("All");
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState("No file chosen");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const user = auth.currentUser;

  // Upload image to Cloudinary
  const uploadImageToCloudinary = async () => {
    if (!image) return "";

    const formData = new FormData();
    formData.append("file", image);
    formData.append("upload_preset", "recipe_uploads");

    try {
      const response = await fetch("https://api.cloudinary.com/v1_1/dyva6tukr/image/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error("Image upload failed:", error);
      setError("Failed to upload image. Try again.");
      return "";
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImageName(file.name); // Display selected file name
    } else {
      setImage(null);
      setImageName("No file chosen");
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!user) {
      setError("You need to be logged in to add a recipe.");
      setLoading(false);
      return;
    }

    if (!title.trim() || !ingredients.trim() || !instructions.trim()) {
      setError("All fields, including ingredients and instructions, must be filled out.");
      setLoading(false);
      return;
    }

    try {
      const imageUrl = await uploadImageToCloudinary();
      if (!imageUrl) {
        setError("Image upload failed.");
        setLoading(false);
        return;
      }

      const recipeRef = await addDoc(collection(db, "recipes"), {
        title: title.trim(),
        ingredients: ingredients.trim(),
        instructions: instructions.trim(),
        imageUrl,
        category,
        likes: [],
        comments: [],
        createdAt: serverTimestamp(),
        authorId: user.uid, // ✅ This makes uploaded recipes visible in profile page
      });

      const recipeId = recipeRef.id;
      const userRef = doc(db, "users", user.uid);

      await updateDoc(userRef, {
        uploadedRecipes: arrayUnion({
          id: recipeId,
          title: title.trim(),
          imageUrl: imageUrl || "/default-image.jpg",
        }),
      });

      alert("Recipe added successfully!");
      setTitle("");
      setIngredients("");
      setInstructions("");
      setImage(null);
      setImageName("No file chosen");
      router.push("/recipes");
    } catch (error) {
      console.error("Error adding recipe:", error);
      setError("Failed to add recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.container}>
        <h2 className={styles.title}>ADD A NEW RECIPE!</h2>
        <p className={styles.subtitle}>Every great meal begins with a shared recipe</p>
        {error && <p className={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit} className={styles.form}>
          <label className={styles.label}>Recipe Title</label>
          <input
            type="text"
            placeholder="Enter recipe title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className={styles.input}
          />

          <label className={styles.label}>Category</label>
          <div className={styles.selectContainer}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={styles.select}
              required
            >
              <option value="All">All</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Gluten-Free">Gluten-Free</option>
              <option value="Dairy-Free">Dairy-Free</option>
            </select>
          </div>

          <label className={styles.label}>Ingredients</label>
          <textarea
            placeholder="Enter ingredients (comma-separated)"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            required
            className={styles.textarea}
          />

          <label className={styles.label}>Instructions</label>
          <textarea
            placeholder="Enter step-by-step instructions"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            required
            className={styles.textarea}
          />

          {/* File Upload */}
          {/* File Upload */}
<label className={styles.label}>Upload Image</label>
<div className={styles.fileContainer}>
  <input
    type="file"
    id="fileInput"
    accept="image/*"
    onChange={handleFileChange}
    className={styles.fileInput}
  />
  <label htmlFor="fileInput" className={styles.fileLabel}>
    {image ? image.name : "Choose Image"}
  </label>
</div>

          <button type="submit" className={styles.submitButton} disabled={loading}>
            {loading ? "Adding Recipe..." : "ADD RECIPE"}
          </button>
        </form>
      </div>
    </div>
  );
}
