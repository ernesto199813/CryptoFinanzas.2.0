import BitcoinOracle from '@/components/BitcoinOracle';
import Navbar from '@/components/Navbar';
import styles from '../page.module.css';

export const metadata = {
  title: 'Oráculo Bitcoin — Análisis Profesional',
  description: 'Predicción de precio de Bitcoin con indicadores técnicos, on-chain y de sentimiento.',
};

export default function BitcoinOraclePage() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <BitcoinOracle />
      </main>
    </div>
  );
}
