import Navbar from "@/components/Navbar";
import EquipoView from "@/components/EquipoView";
import styles from "../page.module.css";

export default function EquipoPage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <EquipoView />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Equipo View.</p>
      </footer>
    </div>
  );
}
