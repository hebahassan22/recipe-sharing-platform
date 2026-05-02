import { motion, AnimatePresence } from "framer-motion";
import Head from "next/head";
import "../styles/globals.css";

function MyApp({ Component, pageProps, router }) {
  return (
    <>
      <Head>
        <title>Recipe App</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Inter:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
        <style>{`
          body {
            margin: 0;
            background-color: #fff9f8; /* soft pastel base */
            font-family: 'Inter', 'Segoe UI', sans-serif;
            color: #2c2c2c;
          }

          a {
            text-decoration: none;
            color: inherit;
          }
        `}</style>
      </Head>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={router.route}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 30 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          style={{
            minHeight: "100vh",
            backgroundColor: "#fff9f8", // matches recipe background
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            overflowX: "hidden",
          }}
        >
          <Component {...pageProps} />
        </motion.div>
      </AnimatePresence>
    </>
  );
}

export default MyApp;
