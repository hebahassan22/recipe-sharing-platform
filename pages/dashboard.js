import { auth } from "../src/firebase/firebaseConfig";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import ProtectedRoute from "../src/components/ProtectedRoute"; // ✅ Import HOC

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Track authentication check

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  if (loading) return <p>🔄 Loading Dashboard...</p>;

  return (
    <ProtectedRoute> {/* ✅ Wrap with ProtectedRoute */}
      <div>
        <h2>Welcome, {user?.email ? user.email : "User"}!</h2>
        <button onClick={handleLogout}>🚪 Logout</button>
      </div>
    </ProtectedRoute>
  );
}

