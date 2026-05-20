import Navbar from "@/components/Navbar";
import PartnerView from "@/components/PartnerView";
import styles from "../page.module.css";

export default function IsoversePage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <PartnerView />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Partner Isoverse View.</p>
      </footer>
    </div>
  );
}
