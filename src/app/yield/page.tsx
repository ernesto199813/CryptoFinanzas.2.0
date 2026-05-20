import Navbar from "@/components/Navbar";
import YieldDashboard from "@/components/YieldDashboard";
import styles from "../page.module.css";

export default function YieldPage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <YieldDashboard />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Yield Services.</p>
      </footer>
    </div>
  );
}
