'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { motion } from 'framer-motion';
import { 
  Coins, 
  Award, 
  Gamepad2, 
  FileSignature, 
  Share2, 
  Vote, 
  Copy, 
  ExternalLink,
  ShieldCheck,
  Check,
  Zap,
  Globe
} from 'lucide-react';
import styles from '@/styles/Tokenomic.module.css';
import pageStyles from '../page.module.css';

interface BenefitItem {
  title: string;
  desc: string;
  icon: React.ReactNode;
}

export default function TokenomicPage() {
  const [copied, setCopied] = useState(false);

  const benefits: BenefitItem[] = [
    {
      title: "Asesorías Premium",
      desc: "Acceso exclusivo a consultorías personalizadas uno a uno con expertos del sector y fundadores de la comunidad.",
      icon: <Zap size={22} />
    },
    {
      title: "Becas Play-to-Earn",
      desc: "Preferencia absoluta en la asignación de becas de juegos NFT premium de la comunidad, como Axie Infinity.",
      icon: <Gamepad2 size={22} />
    },
    {
      title: "Cursos y Certificados NFT",
      desc: "Acceso a formación especializada con certificación verifiable on-chain acuñada directamente en formato NFT.",
      icon: <FileSignature size={22} />
    },
    {
      title: "Links de Referidos Reputacionales",
      desc: "Autorización especial para compartir tus enlaces de afiliados en la comunidad según tu nivel de reputación acumulada.",
      icon: <Share2 size={22} />
    },
    {
      title: "Gobernanza y Decisiones",
      desc: "Participa de forma directa en votaciones de la comunidad para proponer y decidir el rumbo del ecosistema.",
      icon: <Vote size={22} />
    }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText("0x7f702268bceEFD1B07Ae253f3d6904980DaABC83");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={pageStyles.app}>
      <Navbar />
      
      <main className={styles.container}>
        {/* Header Area */}
        <div className={styles.header}>
          <div className={styles.badge}>
            <Coins size={12} style={{ display: 'inline', marginRight: '6px' }} />
            Estructura Financiera
          </div>
          <h1 className={styles.title}>Tokenomics de Crypto Finanzas</h1>
          <p className={styles.subtitle}>
            Una economía digital diseñada para retribuir la dedicación, la lealtad y el apoyo al crecimiento y desarrollo continuo de nuestra gran comunidad.
          </p>
        </div>

        {/* Intro section */}
        <div className={styles.introSection}>
          <motion.div 
            className={styles.introCard}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className={styles.sectionTitle}>¿Qué es un tokenomic y en qué consiste?</h2>
            <div className={styles.paragraphs}>
              <p>
                Un **tokenomic** es la ciencia y estructura de una economía basada enteramente en fichas digitales (tokens). Estos activos poseen utilidades reales definidas on-chain y actúan como incentivos económicos para estructurar interacciones justas.
              </p>
              <p>
                En la comunidad de **Crypto Finanzas**, a partir del año **2024**, decidimos estructurar un tokenomic estratégico con el objetivo de retribuir a los usuarios por su participación activa, sus aportes informativos y su lealtad constante.
              </p>
              <p>
                En una primera instancia, los tokens serán implementados a manera de **Testnet (Prueba)**. Esto significa que tendrán un valor *intrínseco* dentro del ecosistema; no contarán inicialmente con un valor de mercado especulativo, sino que actuarán como cupones de reputación canjeables por privilegios.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Benefits Grid */}
        <div>
          <h2 className={styles.sectionTitle} style={{ textAlign: 'center', marginBottom: '2rem' }}>
            Beneficios para Poseedores del Token
          </h2>
          <div className={styles.benefitsGrid}>
            {benefits.map((benefit, idx) => (
              <motion.div 
                key={benefit.title}
                className={styles.benefitCard}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
              >
                <div className={styles.iconWrapper}>
                  {benefit.icon}
                </div>
                <h3 className={styles.benefitTitle}>{benefit.title}</h3>
                <p className={styles.benefitDesc}>{benefit.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Detailed Contract Specifications */}
        <motion.div 
          className={styles.specSection}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className={styles.specHeader}>
            <div className={styles.specTitleArea}>
              <h2 className={styles.specTitle}>Ficha Técnica del Token (CryptoFi)</h2>
              <p className={styles.specSubtitle}>
                Especificaciones de implementación del Smart Contract y distribución.
              </p>
            </div>
            <div className={styles.blockchainBadge}>
              <Globe size={16} />
              Polygon Network
            </div>
          </div>

          {/* Specs grid details */}
          <div className={styles.specGrid}>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Nombre del Token</span>
              <span className={styles.specValue}>Crypto Finanzas Testnet</span>
            </div>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Símbolo</span>
              <span className={styles.specValue}>CFT</span>
            </div>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Total Supply</span>
              <span className={styles.specValue}>10,000 CFT</span>
            </div>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Decimales</span>
              <span className={styles.specValue}>18</span>
            </div>
          </div>

          {/* Contract address copying area */}
          <div className={styles.contractArea}>
            <div className={styles.contractInfo}>
              <span className={styles.contractLabel}>Dirección de Contrato (Smart Contract)</span>
              <span className={styles.contractAddress}>0x7f702268bceEFD1B07Ae253f3d6904980DaABC83</span>
            </div>
            <div className={styles.contractActions}>
              <button className={styles.copyBtn} onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copiado" : "Copiar Contrato"}
              </button>
              <a 
                href="https://polygonscan.com/token/0x7f702268bceEFD1B07Ae253f3d6904980DaABC83" 
                target="_blank" 
                rel="noopener noreferrer" 
                className={styles.explorerLink}
              >
                PolygonScan
                <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className={pageStyles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Construyendo finanzas transparentes.</p>
      </footer>
    </div>
  );
}
