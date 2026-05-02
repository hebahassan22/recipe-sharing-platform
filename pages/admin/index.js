import { useEffect, useState } from "react";
import { auth, db } from "@/firebase/firebaseConfig";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { useRouter } from "next/router";
import styles from "../../styles/Admin.module.css";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [commentsList, setCommentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("overview");
  const router = useRouter();

  useEffect(() => {
    if (!auth.currentUser) {
      router.push("/login");
      return;
    }

    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchUsers(), fetchRecipes(), fetchAllComments()]);
    setLoading(false);
  };

  const fetchUsers = async () => {
    const snapshot = await getDocs(collection(db, "users"));
    setUsers(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  const fetchRecipes = async () => {
    const snapshot = await getDocs(collection(db, "recipes"));
    setRecipes(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  const fetchAllComments = async () => {
    const recipeSnapshot = await getDocs(collection(db, "recipes"));
    const allComments = [];

    for (const recipeDoc of recipeSnapshot.docs) {
      const recipeData = recipeDoc.data();
      const recipeId = recipeDoc.id;

      if (Array.isArray(recipeData.comments)) {
        for (const comment of recipeData.comments) {
          if (!comment.userId || !comment.text) continue;

          let username = "Unknown";
          try {
            const userSnap = await getDoc(doc(db, "users", comment.userId));
            if (userSnap.exists()) {
              username = userSnap.data().username || "User";
            }
          } catch (err) {
            console.error("Error fetching user:", err);
          }

          allComments.push({
            commentId: comment.id,
            recipeId,
            recipeTitle: recipeData.title || "Untitled",
            text: comment.text,
            username,
          });
        }
      }
    }

    setCommentsList(allComments);
  };

  const handleDeleteUser = async (id) => {
    if (id === auth.currentUser.uid) return; // Prevent self-deletion
    try {
      await deleteDoc(doc(db, "users", id));
      setUsers(users.filter((u) => u.id !== id));
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user. Please check your permissions.");
    }
  };   

  const handleToggleBan = async (userId, currentStatus) => {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { isBanned: !currentStatus });

    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId ? { ...user, isBanned: !currentStatus } : user
      )
    );
  };

  const handleDeleteRecipe = async (id) => {
    await deleteDoc(doc(db, "recipes", id));
    setRecipes(recipes.filter((r) => r.id !== id));
  };

  const handleDeleteComment = async (recipeId, commentId) => {
    const recipeRef = doc(db, "recipes", recipeId);
    const recipeSnap = await getDoc(recipeRef);

    if (recipeSnap.exists()) {
      const updatedComments = (recipeSnap.data().comments || []).filter(
        (c) => c.id !== commentId
      );
      await updateDoc(recipeRef, { comments: updatedComments });
      setCommentsList((prev) =>
        prev.filter((c) => !(c.recipeId === recipeId && c.commentId === commentId))
      );
    }
  };

  const handleBanToggle = async (userId, isBanned) => {
    const userRef = doc(db, "users", userId);
    try {
      await updateDoc(userRef, {
        isBanned: !isBanned,
      });
  
      // Update UI locally
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, isBanned: !isBanned } : user
        )
      );
    } catch (error) {
      console.error("Error toggling ban:", error);
    }
  };  

  return (
    <div className={styles.adminLayout}>
      <aside className={styles.sidebar}>
        <h2 className={styles.logo}>🛠 Admin</h2>
        <ul className={styles.nav}>
          <li onClick={() => setActiveSection("overview")} className={activeSection === "overview" ? styles.active : ""}>
            📊 Overview
          </li>
          <li onClick={() => setActiveSection("users")} className={activeSection === "users" ? styles.active : ""}>
            👥 Manage Users
          </li>
          <li onClick={() => setActiveSection("recipes")} className={activeSection === "recipes" ? styles.active : ""}>
            📖 Manage Recipes
          </li>
          <li onClick={() => setActiveSection("comments")} className={activeSection === "comments" ? styles.active : ""}>
            💬 Manage Comments
          </li>
          <li
    className={styles.userModeButton}
    onClick={() => router.push("/recipes")}
  >
    👤 Switch to User Mode
  </li>
        </ul>
      </aside>

      <main className={styles.mainContent}>
        <h1 className={styles.adminHeading}>Admin Dashboard</h1>

        {loading ? (
          <p>Loading data...</p>
        ) : (
          <>
            {/* OVERVIEW */}
            {activeSection === "overview" && (
              <section className={styles.overviewSection}>
                <h2 className={styles.sectionTitle}>📊 Dashboard Overview</h2>
                <div className={styles.overviewGrid}>
                  <div className={styles.statCard}>
                    <h3>Total Users</h3>
                    <p>{users.length}</p>
                  </div>
                  <div className={styles.statCard}>
                    <h3>Total Recipes</h3>
                    <p>{recipes.length}</p>
                  </div>
                  <div className={styles.statCard}>
                    <h3>Total Comments</h3>
                    <p>{commentsList.length}</p>
                  </div>
                </div>
              </section>
            )}

            {/* USERS */}
            {activeSection === "users" && (
              <div className={styles.grid}>
                {users.map((user) => (
  <div key={user.id} className={styles.card}>
    <p><strong>Name:</strong> {user.username}</p>
    <p><strong>Email:</strong> {user.email}</p>
    <p><strong>Role:</strong> {user.isAdmin ? "Admin" : "User"}</p>

    {user.id !== auth.currentUser.uid && (
      <div className={styles.buttonContainer}>
        <button className={styles.deleteButton} onClick={() => handleDeleteUser(user.id)}>
          🗑️ Delete
        </button>
        <button className={styles.banButton} onClick={() => handleBanToggle(user.id, user.isBanned)}>
          {user.isBanned ? "✅ Unban" : "🚫 Ban User"}
        </button>
      </div>
    )}
  </div>
))}

              </div>
            )}

            {/* RECIPES */}
            {activeSection === "recipes" && (
              <div className={styles.grid}>
              {recipes.map((recipe) => (
                <div key={recipe.id} className={styles.card}>
                  <p><strong>Title:</strong> {recipe.title}</p>
                  <div className={styles.buttonRow}>
                    <button
                      className={styles.viewBtn}
                      onClick={() => router.push(`/recipe/${recipe.id}`)}
                    >
                      👁️ View
                    </button>
                    <button
                      className={styles.editBtn}
                      onClick={() => router.push(`/edit/${recipe.id}`)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className={styles.deleteButton}
                      onClick={() => handleDeleteRecipe(recipe.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>            
            )}

            {/* COMMENTS */}
            {activeSection === "comments" && (
              <div className={styles.grid}>
                {commentsList.map((comment) => (
                  <div key={comment.commentId} className={styles.card}>
                    <p><strong>Recipe:</strong> {comment.recipeTitle}</p>
                    <p><strong>User:</strong> {comment.username}</p>
                    <p><strong>Comment:</strong> {comment.text}</p>
                    <button className={styles.deleteButton} onClick={() => handleDeleteComment(comment.recipeId, comment.commentId)}>
                      🗑️ Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
