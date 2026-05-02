import { useState } from "react";
import { useRouter } from "next/router";
import { auth, db } from "@/firebase/firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import styles from "../styles/Login.module.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Step 1: Sign in the user
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (!user) throw new Error("User authentication failed.");

      // Step 2: Read user data from Firestore
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        throw new Error("User data not found.");
      }

      const userData = userSnap.data();

      // Step 3: Ban check
      if (userData.isBanned) {
        await auth.signOut();
        setError("Your account has been banned. Please contact support.");
        setLoading(false);
        return;
      }

      const isAdmin = userData.isAdmin || false;
      localStorage.setItem("isAdmin", isAdmin);

      // Step 4: Redirect
      router.push(isAdmin ? "/admin" : "/recipes");

    } catch (error) {
      console.error("Login error:", error);

      if (error.code === "permission-denied") {
        setError("You don't have permission to access this data.");
      } else if (error.code === "auth/user-not-found") {
        setError("No account found. Please sign up first.");
      } else if (error.code === "auth/wrong-password") {
        setError("Incorrect password. Please try again.");
      } else if (error.code === "auth/invalid-email") {
        setError("Invalid email format. Please check and try again.");
      } else if (error.code === "auth/too-many-requests") {
        setError("Too many failed attempts. Try again later.");
      } else {
        setError(error.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.container}>
        <h2 className={styles.title}>WELCOME BACK!</h2>
        <p className={styles.subtitle}>Login to explore delicious recipes</p>

        <form onSubmit={handleLogin} className={styles.form}>
          <label className={styles.label} htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.input}
            disabled={loading}
          />

          <label className={styles.label} htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={styles.input}
            disabled={loading}
          />

          <button type="submit" className={styles.loginButton} disabled={loading}>
            {loading ? "Logging in..." : "LOGIN"}
          </button>
        </form>

        {error && (
          <p className={styles.error} aria-live="polite">
            {error}{" "}
            {error.includes("sign up") && (
              <a href="/signup" className={styles.signupLink}>Sign Up Here</a>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
