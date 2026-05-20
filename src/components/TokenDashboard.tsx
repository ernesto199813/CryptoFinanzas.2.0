'use client';

import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWatchContractEvent } from 'wagmi';
import { formatUnits, parseUnits } from 'viem';
import { BASE_TOKEN_ABI } from '@/lib/abi';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Wallet, ArrowUpRight, Activity, Coins, RefreshCw, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import styles from '@/styles/TokenDashboard.module.css';

interface Publication {
  id: number;
  title: string;
  intro: string;
  image: string;
  tag: string;
  link: string;
}

const PUBLICATIONS: Publication[] = [
  {
    id: 1,
    title: "Yield Farming DeFi",
    intro: "Maximiza tus rendimientos haciendo staking en nuestras pools optimizadas de alta liquidez en la red de Base.",
    image: "/images/defi_yield.png",
    tag: "Yield",
    link: "/yield"
  },
  {
    id: 2,
    title: "Sorteos Inteligentes (Raffles)",
    intro: "Participa en sorteos 100% transparentes, seguros y auditados, gobernados directamente por smart contracts en Base.",
    image: "/images/web3_raffles.png",
    tag: "Raffles",
    link: "/raffles"
  },
  {
    id: 3,
    title: "Whitepaper Oficial",
    intro: "Explora la documentación completa y detallada de nuestro ecosistema, tokenomics, gobernanza y hoja de ruta.",
    image: "/images/crypto_academy.png",
    tag: "Academy",
    link: "/whitepaper"
  },
  {
    id: 4,
    title: "Gobernanza & Comunidad",
    intro: "Únete a la DAO de Crypto Finanzas y participa activamente en la toma de decisiones que impulsan nuestro crecimiento.",
    image: "/images/slide1.png",
    tag: "Gobernanza",
    link: "/comunidad"
  },
  {
    id: 5,
    title: "Polaris & Alianzas",
    intro: "Conoce nuestro ecosistema de socios y colaboradores estratégicos en el entorno Web3 y DeFi global.",
    image: "/images/slide2.png",
    tag: "Partners",
    link: "/polaris"
  },
  {
    id: 6,
    title: "Token CF Utility",
    intro: "Conoce la economía de nuestro token, distribución de recompensas, utilidad en el ecosistema e incentivos de liquidez.",
    image: "/images/ac.png",
    tag: "Tokenomics",
    link: "/tokenomic"
  },
  {
    id: 7,
    title: "Auditoría & Seguridad",
    intro: "Garantizamos la máxima seguridad con contratos inteligentes 100% auditados y verificados en Basescan.",
    image: "/images/defi_security.png",
    tag: "Seguridad",
    link: "/whitepaper"
  },
  {
    id: 8,
    title: "BingX & Promociones",
    intro: "Nuestra alianza con BingX ofrece campañas exclusivas de trading y beneficios únicos para nuestra comunidad.",
    image: "/images/defi_alliance.png",
    tag: "Partners",
    link: "/bingx"
  },
  {
    id: 9,
    title: "Ecosistema Isoverse",
    intro: "Explora la integración con el ecosistema Isoverse para expandir la utilidad e interoperabilidad Web3.",
    image: "/images/isoverse_meta.png",
    tag: "Ecosistema",
    link: "/isoverse"
  }
];

const TOKEN_ADDRESS = '0x123...'; // PLACEHOLDER for the user to fill or I'll use a testnet one if I have it.
// I'll use a generic one or let them set it in .env

export default function TokenDashboard() {
  const { address, isConnected } = useAccount();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Read balance
  const { data: balance, refetch: refetchBalance, isFetching } = useReadContract({
    address: process.env.NEXT_PUBLIC_TOKEN_CONTRACT as `0x${string}`,
    abi: BASE_TOKEN_ABI,
    functionName: 'balanceOf',
    args: [address as `0x${string}`],
    query: {
      enabled: !!address,
    }
  });

  const { data: symbol } = useReadContract({
    address: process.env.NEXT_PUBLIC_TOKEN_CONTRACT as `0x${string}`,
    abi: BASE_TOKEN_ABI,
    functionName: 'symbol',
  });

  const { data: decimals } = useReadContract({
    address: process.env.NEXT_PUBLIC_TOKEN_CONTRACT as `0x${string}`,
    abi: BASE_TOKEN_ABI,
    functionName: 'decimals',
  });

  // Write contract
  const { writeContractAsync } = useWriteContract();

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !amount || !decimals) return;

    try {
      setIsTransferring(true);
      const tx = await writeContractAsync({
        address: process.env.NEXT_PUBLIC_TOKEN_CONTRACT as `0x${string}`,
        abi: BASE_TOKEN_ABI,
        functionName: 'transfer',
        args: [recipient as `0x${string}`, parseUnits(amount, Number(decimals))],
      });
      console.log('Transaction sent:', tx);
      setAmount('');
      setRecipient('');
      refetchBalance();
    } catch (err) {
      console.error('Transfer failed:', err);
    } finally {
      setIsTransferring(false);
    }
  };

  if (!isConnected) {
    const itemsPerPage = 9;
    const totalPages = Math.ceil(PUBLICATIONS.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const selectedPublications = PUBLICATIONS.slice(startIndex, startIndex + itemsPerPage);

    return (
      <div className={styles.unconnected}>
        {/* Services Collage Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.servicesSection}
        >
          <div className={styles.sectionHeader}>
            <h2>Nuestros <span className={styles.accent}>Servicios</span></h2>
            <p>Explora nuestras herramientas DeFi y publicaciones diseñadas para potenciar tus finanzas Web3</p>
          </div>

          <div className={styles.collageGrid}>
            <AnimatePresence mode="wait">
              {selectedPublications.map((pub, index) => (
                <motion.div
                  key={pub.id}
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -15 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className={styles.publicationCard}
                >
                  <div className={styles.imageWrapper}>
                    <img 
                      src={pub.image} 
                      alt={pub.title} 
                      className={styles.cardImage} 
                    />
                    <span className={styles.cardTag}>{pub.tag}</span>
                  </div>
                  <div className={styles.cardContent}>
                    <h3>{pub.title}</h3>
                    <p>{pub.intro}</p>
                    <Link href={pub.link} className={styles.cardLink}>
                      Saber más <ArrowRight size={16} />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={styles.pagBtn}
                title="Página Anterior"
              >
                <ChevronLeft size={20} />
              </button>
              <span className={styles.pageIndicator}>
                Página {currentPage} de {totalPages}
              </span>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={styles.pagBtn}
                title="Siguiente Página"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header Info */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={styles.header}
      >
        <div className={styles.welcome}>
          <h2>Overview</h2>
          <p>Manage your {symbol as string || 'Token'} assets</p>
        </div>
        <button onClick={() => refetchBalance()} className={styles.refreshBtn}>
          <RefreshCw size={16} className={isFetching ? styles.spinning : ''} />
          Refresh
        </button>
      </motion.div>

      <div className={styles.grid}>
        {/* Balance Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className={styles.card}
        >
          <div className={styles.cardHeader}>
            <div className={styles.iconCircle}><Coins size={20} /></div>
            <span>My Balance</span>
          </div>
          <div className={styles.balanceValue}>
            {balance ? formatUnits(balance as bigint, Number(decimals || 18)) : '0.00'}
            <span className={styles.symbol}> {symbol as string || 'BTK'}</span>
          </div>
          <div className={styles.cardFooter}>
            <div className={styles.stat}>
              <Activity size={12} />
              <span>Network: Base</span>
            </div>
          </div>
          <div className={styles.cardBlur}></div>
        </motion.div>

        {/* Transfer form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className={styles.card}
        >
          <div className={styles.cardHeader}>
            <div className={styles.iconCircle}><Send size={20} /></div>
            <span>Send Tokens</span>
          </div>
          <form onSubmit={handleTransfer} className={styles.form}>
            <div className={styles.inputGroup}>
              <label>Recipient Address</label>
              <input 
                type="text" 
                placeholder="0x..." 
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
              />
            </div>
            <div className={styles.inputGroup}>
              <label>Amount</label>
              <input 
                type="number" 
                step="any"
                placeholder="0.0" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={isTransferring} className={styles.submitBtn}>
              {isTransferring ? 'Sending...' : 'Send Transaction'}
              <ArrowUpRight size={16} />
            </button>
          </form>
          <div className={styles.cardBlur}></div>
        </motion.div>
      </div>

      {/* Wallet info */}
      <motion.div 
         initial={{ opacity: 0 }}
         whileInView={{ opacity: 1 }}
         className={styles.walletInfo}
      >
        <div className={styles.walletHeader}>
          <Wallet size={16} />
          Connected as: {address?.slice(0, 6)}...{address?.slice(-4)}
        </div>
      </motion.div>
    </div>
  );
}
