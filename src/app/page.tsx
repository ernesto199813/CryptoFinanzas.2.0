import Navbar from "@/components/Navbar";
import TokenDashboard from "@/components/TokenDashboard";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <TokenDashboard />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Powered by Base Network.</p>
      </footer>
    </div>
  );
}
