import Navbar from "@/components/Navbar";
import RaffleList from "@/components/RaffleList";
import styles from "../page.module.css";

export default function RafflesPage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <RaffleList />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Raffles & Rewards.</p>
      </footer>
    </div>
  );
}
