'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import styles from '@/styles/Navbar.module.css';
import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        {/* Logo is now in Sidebar, but we can keep it here or leave as spacer */}
        <span>Crypto Finanzas</span>
      </div>
      <div className={styles.actions} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button onClick={toggleTheme} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--foreground)' }}>
          {theme === 'dark' ? <Sun size={24} /> : <Moon size={24} />}
        </button>
        <ConnectButton 
          accountStatus="address"
          chainStatus="icon"
          showBalance={false}
        />
      </div>
    </nav>
  );
}
