import Navbar from "@/components/Navbar";
import PartnerView from "@/components/PartnerView";
import styles from "../page.module.css";

export default function GrowDigitalPage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <PartnerView />
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Partner Grow Digital View.</p>
      </footer>
    </div>
  );
}
