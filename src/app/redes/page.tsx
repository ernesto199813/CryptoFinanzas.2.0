'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUpRight, 
  MessageSquare, 
  Send, 
  Twitter, 
  Youtube, 
  Radio, 
  FileText, 
  Globe, 
  MessageCircle,
  Sparkles,
  Share2
} from 'lucide-react';
import styles from '@/styles/Redes.module.css';
import pageStyles from '../page.module.css';

interface RedItem {
  title: string;
  desc: string;
  url: string;
  category: 'chats' | 'canales' | 'multimedia' | 'documentos';
  categoryLabel: string;
  actionText: string;
  icon: React.ReactNode;
  theme: {
    glow: string;
    hoverBorder: string;
    hoverShadow: string;
    iconBg: string;
    iconBorder: string;
    iconColor: string;
    badgeHoverBg: string;
    badgeHoverBorder: string;
    badgeHoverText: string;
  };
}

export default function RedesPage() {
  const [activeTab, setActiveTab] = useState<string>('todos');

  const redesList: RedItem[] = [
    {
      title: "Grupo de Telegram",
      desc: "Únete a nuestro chat comunitario principal. Debate sobre criptomonedas, DeFi, trading y comparte conocimientos con miles de miembros activos.",
      url: "https://t.me/CF_Grupo",
      category: "chats",
      categoryLabel: "Mensajería / Chats",
      actionText: "Unirse al Grupo",
      icon: <MessageSquare size={24} />,
      theme: {
        glow: "rgba(0, 136, 204, 0.08)",
        hoverBorder: "rgba(0, 136, 204, 0.35)",
        hoverShadow: "rgba(0, 136, 204, 0.15)",
        iconBg: "rgba(0, 136, 204, 0.1)",
        iconBorder: "rgba(0, 136, 204, 0.2)",
        iconColor: "#0088cc",
        badgeHoverBg: "rgba(0, 136, 204, 0.1)",
        badgeHoverBorder: "rgba(0, 136, 204, 0.2)",
        badgeHoverText: "#0088cc"
      }
    },
    {
      title: "Canal de Estrategias",
      desc: "Accede a nuestro canal exclusivo de Telegram. Señales de trading, análisis técnico avanzado y estrategias de mercado en tiempo real.",
      url: "https://t.me/CF_Estrategias",
      category: "canales",
      categoryLabel: "Canal Oficial",
      actionText: "Ver Estrategias",
      icon: <Send size={24} />,
      theme: {
        glow: "rgba(52, 211, 153, 0.08)",
        hoverBorder: "rgba(52, 211, 153, 0.35)",
        hoverShadow: "rgba(52, 211, 153, 0.15)",
        iconBg: "rgba(52, 211, 153, 0.1)",
        iconBorder: "rgba(52, 211, 153, 0.2)",
        iconColor: "#34d399",
        badgeHoverBg: "rgba(52, 211, 153, 0.1)",
        badgeHoverBorder: "rgba(52, 211, 153, 0.2)",
        badgeHoverText: "#34d399"
      }
    },
    {
      title: "Grupo de WhatsApp",
      desc: "Nuestro canal de chat en WhatsApp para una comunicación directa y alertas instantáneas de la comunidad de Crypto Finanzas.",
      url: "https://chat.whatsapp.com/HjLVXPKUE2O6nOG0DpJIGj",
      category: "chats",
      categoryLabel: "Mensajería / Chats",
      actionText: "Entrar al Chat",
      icon: <MessageCircle size={24} />,
      theme: {
        glow: "rgba(37, 211, 102, 0.08)",
        hoverBorder: "rgba(37, 211, 102, 0.35)",
        hoverShadow: "rgba(37, 211, 102, 0.15)",
        iconBg: "rgba(37, 211, 102, 0.1)",
        iconBorder: "rgba(37, 211, 102, 0.2)",
        iconColor: "#25d366",
        badgeHoverBg: "rgba(37, 211, 102, 0.1)",
        badgeHoverBorder: "rgba(37, 211, 102, 0.2)",
        badgeHoverText: "#25d366"
      }
    },
    {
      title: "Canal de WhatsApp",
      desc: "Sigue nuestro canal de difusión de WhatsApp para enterarte de comunicados de prensa, eventos y novedades críticas antes que nadie.",
      url: "https://www.whatsapp.com/channel/0029VaFoMcs8kyyD86JHbK00",
      category: "canales",
      categoryLabel: "Canal Oficial",
      actionText: "Seguir Canal",
      icon: <Send size={24} />,
      theme: {
        glow: "rgba(16, 185, 129, 0.08)",
        hoverBorder: "rgba(16, 185, 129, 0.35)",
        hoverShadow: "rgba(16, 185, 129, 0.15)",
        iconBg: "rgba(16, 185, 129, 0.1)",
        iconBorder: "rgba(16, 185, 129, 0.2)",
        iconColor: "#10b981",
        badgeHoverBg: "rgba(16, 185, 129, 0.1)",
        badgeHoverBorder: "rgba(16, 185, 129, 0.2)",
        badgeHoverText: "#10b981"
      }
    },
    {
      title: "Twitter / X Oficial",
      desc: "Noticias diarias, hilos educativos, análisis del mercado cripto global y debates en vivo en espacios de audio interactivos.",
      url: "https://twitter.com/CryptoFinanzas_",
      category: "multimedia",
      categoryLabel: "Multimedia & Redes",
      actionText: "Seguir en X",
      icon: <Twitter size={24} />,
      theme: {
        glow: "rgba(248, 250, 252, 0.05)",
        hoverBorder: "rgba(248, 250, 252, 0.25)",
        hoverShadow: "rgba(248, 250, 252, 0.1)",
        iconBg: "rgba(248, 250, 252, 0.05)",
        iconBorder: "rgba(248, 250, 252, 0.15)",
        iconColor: "#f8fafc",
        badgeHoverBg: "rgba(248, 250, 252, 0.08)",
        badgeHoverBorder: "rgba(248, 250, 252, 0.18)",
        badgeHoverText: "#f8fafc"
      }
    },
    {
      title: "Canal de YouTube",
      desc: "Videoanálisis exhaustivos, tutoriales paso a paso de plataformas DeFi, explicaciones Web3 simples y grabaciones de eventos.",
      url: "https://www.youtube.com/@cryptofinanzas_/videos",
      category: "multimedia",
      categoryLabel: "Multimedia & Redes",
      actionText: "Ver Videos",
      icon: <Youtube size={24} />,
      theme: {
        glow: "rgba(239, 68, 68, 0.08)",
        hoverBorder: "rgba(239, 68, 68, 0.35)",
        hoverShadow: "rgba(239, 68, 68, 0.15)",
        iconBg: "rgba(239, 68, 68, 0.1)",
        iconBorder: "rgba(239, 68, 68, 0.2)",
        iconColor: "#ef4444",
        badgeHoverBg: "rgba(239, 68, 68, 0.1)",
        badgeHoverBorder: "rgba(239, 68, 68, 0.2)",
        badgeHoverText: "#ef4444"
      }
    },
    {
      title: "Podcast en Audius",
      desc: "Nuestros episodios de podcast oficiales alojados de forma descentralizada en la red Web3 de Audius. Escúchanos en cualquier lugar.",
      url: "https://audius.co/cryptofinanzas_",
      category: "multimedia",
      categoryLabel: "Multimedia & Redes",
      actionText: "Escuchar Podcast",
      icon: <Radio size={24} />,
      theme: {
        glow: "rgba(168, 85, 247, 0.08)",
        hoverBorder: "rgba(168, 85, 247, 0.35)",
        hoverShadow: "rgba(168, 85, 247, 0.15)",
        iconBg: "rgba(168, 85, 247, 0.1)",
        iconBorder: "rgba(168, 85, 247, 0.2)",
        iconColor: "#a855f7",
        badgeHoverBg: "rgba(168, 85, 247, 0.1)",
        badgeHoverBorder: "rgba(168, 85, 247, 0.2)",
        badgeHoverText: "#a855f7"
      }
    },
    {
      title: "Documentación Whitepaper",
      desc: "Lee el whitepaper oficial completo en nuestro visor de alta fidelidad y explora las bases técnicas del ecosistema.",
      url: "/whitepaper",
      category: "documentos",
      categoryLabel: "Documentos",
      actionText: "Leer Whitepaper",
      icon: <FileText size={24} />,
      theme: {
        glow: "rgba(59, 130, 246, 0.08)",
        hoverBorder: "rgba(59, 130, 246, 0.35)",
        hoverShadow: "rgba(59, 130, 246, 0.15)",
        iconBg: "rgba(59, 130, 246, 0.1)",
        iconBorder: "rgba(59, 130, 246, 0.2)",
        iconColor: "#3b82f6",
        badgeHoverBg: "rgba(59, 130, 246, 0.1)",
        badgeHoverBorder: "rgba(59, 130, 246, 0.2)",
        badgeHoverText: "#3b82f6"
      }
    }
  ];

  const filteredRedes = activeTab === 'todos' 
    ? redesList 
    : redesList.filter(item => item.category === activeTab);

  return (
    <div className={pageStyles.app}>
      <Navbar />
      
      <main className={styles.container}>
        {/* Header Section */}
        <div className={styles.header}>
          <div className={styles.badge}>
            <Sparkles size={12} style={{ display: 'inline', marginRight: '6px' }} />
            Comunidad Descentralizada
          </div>
          <h1 className={styles.title}>Nuestras Redes</h1>
          <p className={styles.subtitle}>
            Conéctate con la comunidad de Crypto Finanzas directamente en nuestras plataformas oficiales. Elige el canal que prefieras para interactuar y aprender.
          </p>
        </div>

        {/* Tab Filters */}
        <div className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'todos' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('todos')}
          >
            Todos
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'chats' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('chats')}
          >
            Chats / Mensajería
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'canales' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('canales')}
          >
            Canales Oficiales
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'multimedia' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('multimedia')}
          >
            Multimedia & Social
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'documentos' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('documentos')}
          >
            Documentación
          </button>
        </div>

        {/* Grid Area */}
        <motion.div 
          className={styles.grid}
          layout
        >
          <AnimatePresence mode="popLayout">
            {filteredRedes.map((red) => (
              <motion.a 
                key={red.title}
                href={red.url}
                target={red.url.startsWith('http') ? "_blank" : "_self"}
                rel="noopener noreferrer"
                className={styles.card}
                style={{
                  ['--glow-color' as any]: red.theme.glow,
                  ['--hover-border' as any]: red.theme.hoverBorder,
                  ['--hover-shadow' as any]: red.theme.hoverShadow,
                  ['--icon-bg' as any]: red.theme.iconBg,
                  ['--icon-border' as any]: red.theme.iconBorder,
                  ['--icon-color' as any]: red.theme.iconColor,
                  ['--badge-hover-bg' as any]: red.theme.badgeHoverBg,
                  ['--badge-hover-border' as any]: red.theme.badgeHoverBorder,
                  ['--badge-hover-text' as any]: red.theme.badgeHoverText,
                  ['--action-color' as any]: red.theme.iconColor,
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                whileHover={{ y: -5 }}
              >
                {/* Header of the Card */}
                <div className={styles.cardHeader}>
                  <div className={styles.iconContainer}>
                    {red.icon}
                  </div>
                  <ArrowUpRight size={20} className={styles.arrowIcon} />
                </div>

                {/* Content details */}
                <div className={styles.cardContent}>
                  <h3 className={styles.cardTitle}>{red.title}</h3>
                  <p className={styles.cardDesc}>{red.desc}</p>
                </div>

                {/* Footer details */}
                <div className={styles.cardFooter}>
                  <span className={styles.badgeMini}>{red.categoryLabel}</span>
                  <span className={styles.actionText}>
                    {red.actionText}
                  </span>
                </div>
              </motion.a>
            ))}
          </AnimatePresence>
        </motion.div>
      </main>

      <footer className={pageStyles.footer}>
        <p>&copy; 2026 Crypto Finanzas. Conectando la Web3 de forma profesional.</p>
      </footer>
    </div>
  );
}
