import { useRouter } from "next/router";
import styles from "../styles/SignupChoice.module.css"; // Import the updated CSS file

export default function SignupChoice() {
  const router = useRouter();

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>
        Join <span>Kitchen Compass</span>
      </h2>
      <p className={styles.subtitle}>
        Sign up to add your own recipes, log in if you're an existing user, or continue as a guest.
      </p>

      <div className={styles.buttonContainer}>
        <button
          onClick={() => router.push("/signup")}
          className={`${styles.button} ${styles.signupButton}`}
        >
          📝 Sign Up
        </button>

        <button
          onClick={() => router.push("/login")}
          className={`${styles.button} ${styles.loginButton}`}
        >
          🔑 Login
        </button>

        <button
          onClick={() => router.push("/recipes")}
          className={`${styles.button} ${styles.skipButton}`}
        >
          ⏩ Skip for Now
        </button>
      </div>
    </div>
  );
}
