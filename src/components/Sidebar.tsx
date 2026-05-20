'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BarChart3, 
  Coins, 
  Ticket, 
  ShoppingBag, 
  PanelLeftClose, 
  PanelLeftOpen,
  LayoutDashboard,
  Sparkles,
  Menu,
  Info,
  Handshake,
  Network,
  FileText,
  Users,
  Briefcase,
  LineChart,
  Star,
  Gem,
  Globe,
  Building,
  TrendingUp,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from '@/styles/Sidebar.module.css';

type NavItem = {
  name: string;
  href?: string;
  icon: React.ReactNode;
  isNew?: boolean;
  subItems?: { name: string; href: string }[];
};

const navItems: NavItem[] = [
  { name: 'Inicio', href: '/', icon: <LayoutDashboard size={20} /> },
  { name: 'Oráculo Bitcoin', href: '/bitcoin-oracle', icon: <TrendingUp size={20} /> },
  { 
    name: 'Sobre', 
    icon: <Info size={20} />,
    subItems: [
      { name: 'La Comunidad', href: '/comunidad' },
      { name: 'Equipo de trabajo', href: '/equipo' }
    ]
  },
  { 
    name: 'Partner', 
    icon: <Handshake size={20} />,
    subItems: [
      { name: 'Bingx', href: '/bingx' },
      { name: 'Polaris', href: '/polaris' },
      { name: 'Token MITHR', href: '/token-mithr' },
      { name: 'Isoverse', href: '/isoverse' },
      { name: 'Crypto Empresarios', href: '/empresarios' },
      { name: 'Grow digital', href: '/grow-digital' }
    ]
  },
  { name: 'Nuestras Redes', href: '/redes', icon: <Network size={20} /> },
  { name: 'Whitepaper', href: '/whitepaper', icon: <FileText size={20} /> },
  { name: 'Tokenomic', href: '/tokenomic', icon: <Coins size={20} /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  const toggleAccordion = (name: string) => {
    if (isCollapsed) setIsCollapsed(false);
    setOpenAccordions(prev => ({ ...prev, [name]: !prev[name] }));
  };

  // Update sidebar width variable whenever states change
  React.useEffect(() => {
    const width = isHidden ? 0 : (isCollapsed ? 80 : 260);
    document.documentElement.style.setProperty('--sidebar-width', `${width}px`);
  }, [isCollapsed, isHidden]);

  // Auto-open accordions on navigation when sub-routes are active
  React.useEffect(() => {
    navItems.forEach(item => {
      if (item.subItems && item.subItems.some(sub => pathname === sub.href)) {
        setOpenAccordions(prev => ({ ...prev, [item.name]: true }));
      }
    });
  }, [pathname]);

  if (isHidden) {
    return (
      <motion.button 
        className={styles.showBtn}
        onClick={() => setIsHidden(false)}
        initial={{ x: -50 }}
        animate={{ x: 0 }}
        whileHover={{ scale: 1.1 }}
      >
        <PanelLeftOpen size={24} />
      </motion.button>
    );
  }

  return (
    <motion.div 
      className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}
      animate={{ 
        width: isCollapsed ? 80 : 260,
      }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className={styles.header}>
        <div className={styles.logoContainer}>
          {isCollapsed ? (
            <div className={styles.logoIconCollapsed}>
              <Coins size={20} />
            </div>
          ) : (
            <img 
              src="/logo.png" 
              alt="Crypto Finanzas" 
              className={styles.logoImageExpanded} 
            />
          )}
        </div>
        {!isCollapsed && (
          <div className={styles.headerActions}>
            <button 
              className={styles.toggleBtn}
              onClick={() => setIsCollapsed(true)}
              title="Collapse"
            >
              <PanelLeftClose size={18} />
            </button>
            <button 
              className={styles.toggleBtn}
              onClick={() => setIsHidden(true)}
              title="Hide Sidebar"
            >
              <Menu size={18} />
            </button>
          </div>
        )}
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => {
          if (item.subItems) {
            const isOpen = openAccordions[item.name];
            const hasActiveSub = item.subItems.some(sub => pathname === sub.href);
            return (
              <div key={item.name} className={styles.accordionContainer}>
                <motion.div 
                  className={`${styles.navItem} ${hasActiveSub ? styles.active : ''}`}
                  onClick={() => toggleAccordion(item.name)}
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={styles.iconWrapper}>
                    {item.icon}
                  </div>
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.div 
                        className={styles.labelWrapper}
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                      >
                        <span>{item.name}</span>
                        <ChevronDown 
                          size={16} 
                          className={styles.chevron}
                          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
                
                <AnimatePresence>
                  {isOpen && !isCollapsed && (
                    <motion.div 
                      className={styles.accordionContent}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                    >
                      {item.subItems.map(sub => {
                        const isSubActive = pathname === sub.href;
                        return (
                          <Link key={sub.name} href={sub.href}>
                            <div className={`${styles.subItem} ${isSubActive ? styles.activeSubItem : ''}`}>
                              <span className={styles.subItemDot} />
                              {sub.name}
                            </div>
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          }

          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href || '#'}>
              <motion.div 
                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                whileHover={{ x: 5 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className={styles.iconWrapper}>
                  {item.icon}
                </div>
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.div 
                      className={styles.labelWrapper}
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                    >
                      <span>{item.name}</span>
                      {item.isNew && (
                        <span className={styles.newBadge}>
                          <Sparkles size={10} />
                          New
                        </span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
                {isActive && <motion.div layoutId="activeNav" className={styles.activeIndicator} />}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.userSection}>
           <div className={styles.avatar}>U</div>
           {!isCollapsed && (
             <div className={styles.userInfo}>
               <p className={styles.userName}>Ernest</p>
               <p className={styles.userStatus}>Online</p>
             </div>
           )}
        </div>
        <button 
          className={styles.sidebarCollapseToggle}
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
    </motion.div>
  );
}
