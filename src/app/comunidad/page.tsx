import Navbar from "@/components/Navbar";
import ComunidadView from "@/components/ComunidadView";
import styles from "../page.module.css";

export default function ComunidadPage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <ComunidadView />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Comunidad View.</p>
      </footer>
    </div>
  );
}
