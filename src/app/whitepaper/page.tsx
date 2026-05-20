import Navbar from "@/components/Navbar";
import WhitepaperView from "@/components/WhitepaperView";
import styles from "../page.module.css";

export default function WhitepaperPage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <WhitepaperView />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Whitepaper View.</p>
      </footer>
    </div>
  );
}
