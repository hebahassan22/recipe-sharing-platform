import Link from "next/link";
import { useRouter } from "next/router";
import Image from "next/image";
import styles from "../styles/Home.module.css";
import { motion } from "framer-motion";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";
import { useState, useEffect } from "react";

export default function Home() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentTagline, setCurrentTagline] = useState(0);

  const taglines = [
    "Discover <span>Delicious Recipes</span> for Every Occasion!",
    "Explore <span>Global Cuisines</span> from Your Kitchen!",
    "Cook <span>Healthy & Tasty</span> Meals with Ease!"
  ];

  // Rotate taglines every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTagline((prev) => (prev + 1) % taglines.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.container}>
      {/* 🔹 Header (Now Responsive) */}
      <header className={styles.header}>
        <div className={styles.logoContainer}>
          <Image 
            src="/logo.png" 
            alt="Kitchen Compass Logo" 
            width={70} 
            height={70} 
            priority
          />
          <h1 className={styles.siteTitle}>Kitchen Compass</h1>
        </div>
        
        {/* Mobile Menu Toggle */}
        <button 
          className={styles.menuToggle} 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          ☰
        </button>

        <nav className={`${styles.navbar} ${isMenuOpen ? styles.navbarOpen : ''}`}>
          <ul>
            <li><Link href="/" className={router.pathname === "/" ? styles.activeLink : ""}>Home</Link></li>
            <li><Link href="/recipes" className={router.pathname === "/recipes" ? styles.activeLink : ""}>Recipes</Link></li>
            <li><Link href="/about" className={router.pathname === "/about" ? styles.activeLink : ""}>About</Link></li>
            <li><Link href="/contact" className={router.pathname === "/contact" ? styles.activeLink : ""}>Contact</Link></li>
          </ul>
        </nav>
      </header>

      {/* 🔹 Hero Section (With Dynamic Tagline) */}
      <section className={styles.heroContainer}>
        <div className={styles.heroOverlay} />
        <div className={styles.heroTextContainer}>
          <motion.h2
            key={currentTagline}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
            className={styles.heroText}
            dangerouslySetInnerHTML={{ __html: taglines[currentTagline] }}
          />
          <p className={styles.subtext}>
            "A pinch of passion, a dash of creativity, and a spoonful of love make the perfect dish." – Auguste Escoffier
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={styles.exploreButton}
            onClick={() => router.push("/recipes")}
            aria-label="Explore recipes"
          >
            Explore Recipes 🍽
          </motion.button>
        </div>
      </section>

      {/* 🔹 About Section (With Icons) */}
      <section className={styles.aboutSection}>
  <h2>Food is More than Just Nourishment</h2>
  <div className={styles.aboutContent}>
    <p>
      It’s an <strong className={styles.highlight}>experience</strong>, a{' '}
      <strong className={styles.highlight}>tradition</strong>, and a way to bring people together.
      At <strong className={styles.brand}>Kitchen Compass</strong>, we celebrate the{' '}
      <strong className={styles.highlight}>joy of cooking</strong>.
    </p>
    <p>
      From <strong className={styles.highlight}>quick & healthy breakfasts</strong> to{' '}
      <strong className={styles.highlight}>flavorful lunches, comforting dinners, and indulgent desserts</strong>,
      we offer a variety of cuisines.
    </p>
  </div>
</section>
      
      {/* 🔹 Signup Section */}
<section className={styles.signupSection}>
  <h2>Join <span>Kitchen Compass</span></h2>
  <p>Sign up to save recipes or continue browsing as a guest.</p>

  <div className={styles.buttonContainer}>
    {/* Sign Up Button */}
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className={styles.signupButton}
      onClick={() => router.push("/signup")}
    >
      📝 Sign Up
    </motion.button>

    {/* Login Button */}
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className={styles.loginButton}
      onClick={() => router.push("/login")}
    >
      🔑 Login
    </motion.button>

    {/* Skip for Now Button */}
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className={styles.skipButton}
      onClick={() => router.push("/recipes")}
    >
      ⏩ Skip for Now
    </motion.button>
  </div>
</section>

      {/* 🔹 Footer (With Social Links) */}
      <footer className={styles.footer}>
        <p>© 2025 Kitchen Compass. All Rights Reserved.</p>
        <div className={styles.socialIcons}>
          <a href="https://facebook.com" aria-label="Facebook">
            <FaFacebook className={styles.icon} />
          </a>
          <a href="https://instagram.com" aria-label="Instagram">
            <FaInstagram className={styles.icon} />
          </a>
          <a href="https://twitter.com" aria-label="Twitter">
            <FaTwitter className={styles.icon} />
          </a>
        </div>
        <button 
          className={styles.backToTop} 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
        >
          ↑
        </button>
      </footer>
    </div>
  );
}