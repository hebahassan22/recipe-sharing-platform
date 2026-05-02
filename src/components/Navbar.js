import Link from "next/link";
import { useEffect, useState } from "react";
import { auth, db } from "@/firebase/firebaseConfig";
import { useRouter } from "next/router";
import { doc, getDoc } from "firebase/firestore";
import styles from "../styles/Navbar.module.css";

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          setIsAdmin(userData.isAdmin || false);
        }
      }
    });
  
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    router.push("/login");
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <Link href="/">🍳 Kitchen Compass</Link>
      </div>

      <ul className={styles.navLinks}>
        <li><Link href="/">Home</Link></li>
        <li>
          <Link href={user ? "/recipes" : "/signupChoice"}>Recipes</Link>
        </li>
        <li><Link href="/about">About</Link></li>
        <li><Link href="/contact">Contact</Link></li>

        {user && isAdmin && (
          <li><Link href="/admin">🛠 Admin Panel</Link></li>
        )}

        {user ? (
          <li>
            <button onClick={handleLogout} className={styles.logoutButton}>
              🚪 Logout
            </button>
          </li>
        ) : (
          <>
            <li><Link href="/login">🔑 Login</Link></li>
            <li><Link href="/signup">📝 Signup</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
}
