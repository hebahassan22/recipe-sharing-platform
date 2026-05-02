import { useState } from "react";
import { useRouter } from "next/router";
import { auth, db } from "@/firebase/firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import styles from "../styles/Signup.module.css";

const Signup = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    dob: "",
    phone: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    // ✅ Client-side phone number validation
    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Phone number must be exactly 10 digits.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      const user = userCredential.user;

      const userRef = doc(db, "users", user.uid);

      await setDoc(
        userRef,
        {
          uid: user.uid,
          username: formData.name || "User",
          email: formData.email,
          dob: formData.dob || "",
          phone: formData.phone || "",
          bio: "Excited to explore recipes!",
          profileImageUrl:
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbZPi8Q25_Wy5OnIrMEji5_Rk63WhS77URXw&s",
          savedRecipes: [],
          uploadedRecipes: [],
          likedRecipes: [],
          commentedRecipes: [],
          isAdmin: false,
          isBanned: false,
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );

      setFormData({
        name: "",
        email: "",
        password: "",
        dob: "",
        phone: "",
      });

      router.push("/recipes");
    } catch (error) {
      console.error("Signup Error:", error.message);
      setError(error.message);
    }
  };

  const handleSkip = () => {
    router.push("/recipes");
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.container}>
        <h2 className={styles.title}>CREATE YOUR ACCOUNT!</h2>
        <p className={styles.subtitle}>Join us and start exploring delicious recipes</p>

        {error && <p className={styles.error}>{error}</p>}

        <form onSubmit={handleSignup} className={styles.form}>
          <label className={styles.label}>Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
            className={styles.input}
          />

          <label className={styles.label}>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            className={styles.input}
          />

          <label className={styles.label}>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
            className={styles.input}
          />

          <label className={styles.label}>Date of Birth</label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            required
            className={styles.input}
          />

          <label className={styles.label}>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={handleChange}
            required
            maxLength="10"
            pattern="\d{10}"
            className={styles.input}
          />

          <button type="submit" className={styles.signupButton}>
            SIGN UP
          </button>
          <button type="button" onClick={handleSkip} className={styles.skipButton}>
            SKIP FOR NOW
          </button>
        </form>
      </div>
    </div>
  );
};

export default Signup;
