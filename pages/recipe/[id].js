import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
} from "firebase/firestore";
import { db, auth } from "@/firebase/firebaseConfig";
import Image from "next/image";
import styles from "/styles/RecipeDetail.module.css";
import StarIcon from "@mui/icons-material/Star";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

export default function RecipeDetail() {
  const router = useRouter();
  const { id } = router.query;

  const [recipe, setRecipe] = useState(null);
  const [ingredientList, setIngredientList] = useState([]);
  const [checkedIngredients, setCheckedIngredients] = useState([]);
  const [rating, setRating] = useState(0);
  const [userRating, setUserRating] = useState(null);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editedCommentText, setEditedCommentText] = useState("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchRecipe = async () => {
      if (id) {
        const recipeRef = doc(db, "recipes", id);
        const docSnap = await getDoc(recipeRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setRecipe(data);
          const ingredients = data.ingredients?.split(",").map((i) => i.trim()) || [];
          setIngredientList(ingredients);
          setComments(data.comments || []);
        }
      }
    };
    fetchRecipe();
  }, [id]);

  const handleCheckboxChange = (ingredient) => {
    setCheckedIngredients((prev) =>
      prev.includes(ingredient)
        ? prev.filter((item) => item !== ingredient)
        : [...prev, ingredient]
    );
  };

  const handleCheckAll = () => setCheckedIngredients(ingredientList);
  const handleUncheckAll = () => setCheckedIngredients([]);

  const handleRating = async (value) => {
    if (!user) return alert("Please log in to rate recipes.");
    setRating(value);
    setUserRating(value);

    const recipeRef = doc(db, "recipes", id);
    await updateDoc(recipeRef, {
      ratings: arrayUnion({ userId: user.uid, rating: value }),
    });
  };

  const handleCommentSubmit = async () => {
    if (!comment.trim()) return;
    if (!user) return alert("Please log in to comment.");

    const newComment = {
      text: comment.trim(),
      userId: user.uid,
      username: user.displayName || user.email,
      timestamp: new Date(),
    };

    const recipeRef = doc(db, "recipes", id);
    await updateDoc(recipeRef, {
      comments: arrayUnion(newComment),
    });

    setComments((prev) => [...prev, newComment]);
    setComment("");
  };

  const handleEditClick = (index, currentText) => {
    setEditingIndex(index);
    setEditedCommentText(currentText);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditedCommentText("");
  };

  const handleSaveEdit = async (index) => {
    const updatedComments = [...comments];
    updatedComments[index].text = editedCommentText;

    const recipeRef = doc(db, "recipes", id);
    await updateDoc(recipeRef, {
      comments: updatedComments,
    });

    setComments(updatedComments);
    setEditingIndex(null);
    setEditedCommentText("");
  };

  const handleDeleteComment = async (commentToDelete) => {
    const updatedComments = comments.filter(
      (c) =>
        !(
          c.text === commentToDelete.text &&
          c.userId === commentToDelete.userId &&
          c.timestamp?.seconds === commentToDelete.timestamp?.seconds
        )
    );

    const recipeRef = doc(db, "recipes", id);
    await updateDoc(recipeRef, {
      comments: updatedComments,
    });

    setComments(updatedComments);
  };

  if (!recipe) return <p>Loading recipe...</p>;

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.mainContentArea}>
        <h1 className={styles.title}>{recipe.title}</h1>
  
  <div className={`${styles.transparentContainer} ${styles.ingredientImageWrapper}`}>
  <div className={styles.ingredientLeft}>
    <h3 className={styles.sectionTitle}>Ingredients</h3>
    <div className={styles.checkButtons}>
      <button onClick={handleCheckAll}>Check All</button>
      <button onClick={handleUncheckAll}>Uncheck All</button>
    </div>
    {ingredientList.length > 0 ? (
      <ul className={styles.list}>
        {ingredientList.map((ingredient, idx) => (
          <li key={idx}>
            <label>
              <input
                type="checkbox"
                checked={checkedIngredients.includes(ingredient)}
                onChange={() => handleCheckboxChange(ingredient)}
              />
              {" "}{ingredient}
            </label>
          </li>
        ))}
      </ul>
    ) : (
      <p>No ingredients listed.</p>
    )}
  </div>

  <div className={styles.ingredientRight}>
    {recipe.imageUrl && (
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className={styles.imageWrapper}
      >
      <Image
        src={recipe.imageUrl}
        alt={recipe.title}
        fill
        className={styles.recipeImage}
        style={{ objectFit: "cover", borderRadius: "12px" }}
      />
      </motion.div>
    )}
  </div>
</div>

      <div className={styles.instructionsSection}>
        <div className={styles.transparentContainer}>
          <h3 className={styles.sectionTitle}>Instructions</h3>
          {recipe.instructions ? (
            <motion.ol
              className={styles.instructionsList}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              {recipe.instructions.split(".").filter(Boolean).map((step, idx) => (
                <li key={idx}>{step.trim()}.</li>
              ))}
            </motion.ol>
          ) : (
            <p>No instructions provided.</p>
          )}
        </div>
      </div>    

      <div className={styles.ratingSection}>
        <div className={styles.transparentContainer}>
          <h3 className={styles.sectionTitle}>Rate this recipe</h3>
          {!user && (
            <p style={{ color: "red", marginBottom: "10px" }}>
              Please log in to rate this recipe.
            </p>
          )}
          <div className={styles.rating}>
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon
                key={star}
                onClick={() => handleRating(star)}
                className={
                  star <= (userRating || rating)
                    ? styles.filledStar
                    : styles.emptyStar
                }
              />
            ))}
          </div>
          
  
          <div className={styles.commentSection}>
            {!user && (
              <p style={{ color: "red", marginBottom: "8px" }}>
                Please log in to add a comment.
              </p>
            )}
            <input
              type="text"
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={!user}
            />
            <button onClick={handleCommentSubmit} disabled={!user}>
              Comment
            </button>
          </div>
  
          <div className={styles.comments}>
            {comments.map((c, idx) => (
              <div key={idx} className={styles.comment}>
                <p>
                  <strong>{c.username || "Anonymous"}:</strong>{" "}
                  {editingIndex === idx ? (
                    <>
                      <input
                        type="text"
                        value={editedCommentText}
                        onChange={(e) => setEditedCommentText(e.target.value)}
                      />
                      <div className={styles.commentActions}>
                        <button onClick={() => handleSaveEdit(idx)}>Save</button>
                        <button onClick={handleCancelEdit}>Cancel</button>
                      </div>
                    </>
                  ) : (
                    <> {c.text} </>
                  )}
                </p>
                <em
                  title={
                    c.timestamp?.seconds
                      ? new Date(c.timestamp.seconds * 1000).toLocaleString()
                      : ""
                  }
                >
                  {c.timestamp?.seconds
                    ? formatDistanceToNow(new Date(c.timestamp.seconds * 1000)) + " ago"
                    : ""}
                </em>
                {user && user.uid === c.userId && editingIndex !== idx && (
                  <div className={styles.commentActions}>
                    <button onClick={() => handleEditClick(idx, c.text)}>Edit</button>
                    <button onClick={() => handleDeleteComment(c)}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        </div>
  
        <button className={styles.backButton} onClick={() => router.back()}>
          ← Back
        </button>
      </div>
    </div>
  );  
}
