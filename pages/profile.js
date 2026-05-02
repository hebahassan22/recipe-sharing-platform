import { useState, useEffect } from "react";
import { auth, db } from "@/firebase/firebaseConfig";
import {
  doc, getDoc, updateDoc, deleteDoc,
  collection, query, where, getDocs
} from "firebase/firestore";
import styles from "../styles/Profile.module.css";
import { useRouter } from "next/router";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [bio, setBio] = useState("");
  const [editingBio, setEditingBio] = useState(false);
  const [uploadedRecipes, setUploadedRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [likedRecipes, setLikedRecipes] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        setUserData(data);
        setBio(data.bio || "");

        const uploadedQuery = query(
          collection(db, "recipes"),
          where("authorId", "==", user.uid)
        );
        const uploadedSnap = await getDocs(uploadedQuery);
        const uploaded = uploadedSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setUploadedRecipes(uploaded);

        fetchRecipes(data.savedRecipes || [], setSavedRecipes);
        fetchRecipes(data.likedRecipes || [], setLikedRecipes);
      }
    };

    const fetchRecipes = async (ids, setter) => {
      const results = await Promise.all(
        ids.map(async (id) => {
          try {
            const snap = await getDoc(doc(db, "recipes", id));
            return snap.exists() ? { id, ...snap.data() } : null;
          } catch {
            return null;
          }
        })
      );
      setter(results.filter(Boolean));
    };

    fetchUserData();
  }, []);

  const handleBioSave = async () => {
    const user = auth.currentUser;
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, { bio });
    setEditingBio(false);
  };

  const handleDeleteRecipe = async (recipeId) => {
    if (!confirm("Are you sure you want to delete this recipe?")) return;

    await deleteDoc(doc(db, "recipes", recipeId));
    setUploadedRecipes(prev => prev.filter(r => r.id !== recipeId));
  };

  const handleLogout = () => {
    auth.signOut();
    router.push("/");
  };

  if (!userData) return <div className={styles.loading}>Loading profile...</div>;

  const RecipeCard = ({ recipe }) => {
    const isOwner = recipe.authorId === auth.currentUser?.uid;

    return (
      <div className={styles.recipeCard}>
        <img src={recipe.imageUrl || "/default-image.jpg"} alt={recipe.title} className={styles.recipeImage} />
        <h4>{recipe.title}</h4>
        <button onClick={() => router.push(`/recipe/${recipe.id}`)} className={styles.viewBtn}>View</button>

        {isOwner && (
          <div className={styles.buttonGroup}>
            <button onClick={() => router.push(`/edit/${recipe.id}`)} className={styles.editBtn}>Edit</button>
            <button onClick={() => handleDeleteRecipe(recipe.id)} className={styles.deleteBtn}>Delete</button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.profilePage}>
      <div className={styles.banner}>
        <img src="/default-avatar.png" alt="Profile" className={styles.avatar} />

        <h2>{userData.username}</h2>
        <p>{userData.email}</p>
        <p>Joined: {new Date(auth.currentUser.metadata.creationTime).toLocaleDateString()}</p>

        <div className={styles.bioSection}>
          {editingBio ? (
            <>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} className={styles.bioEdit} />
              <button onClick={handleBioSave} className={styles.saveButton}>Save</button>
            </>
          ) : (
            <>
              <p className={styles.bio}>{bio || "No bio added."}</p>
              <button onClick={() => setEditingBio(true)} className={styles.editButton}>Edit Bio</button>
            </>
          )}
        </div>

        <button onClick={handleLogout} className={styles.logoutButton}>Logout</button>
      </div>

      <div className={styles.section}>
        <h3>Uploaded Recipes</h3>
        <div className={styles.grid}>
          {uploadedRecipes.length > 0 ? (
            uploadedRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
          ) : (
            <p>No uploaded recipes.</p>
          )}
        </div>
      </div>

      <div className={styles.section}>
        <h3>Saved Recipes</h3>
        <div className={styles.grid}>
          {savedRecipes.length > 0 ? (
            savedRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
          ) : (
            <p>No saved recipes.</p>
          )}
        </div>
      </div>

      <div className={styles.section}>
        <h3>Liked Recipes</h3>
        <div className={styles.grid}>
          {likedRecipes.length > 0 ? (
            likedRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
          ) : (
            <p>No liked recipes.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
