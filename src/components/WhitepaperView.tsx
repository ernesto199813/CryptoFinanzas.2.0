'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import styles from '@/styles/WhitepaperView.module.css';

interface TimelinePhase {
  number: string;
  title: string;
  subtitle: string;
  milestones: string[];
}

export default function WhitepaperView() {
  const [showPdf, setShowPdf] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const driveViewUrl = "https://drive.google.com/file/d/1JREF4L8YjfKo6E-QgGD818_EVMNooxtX/view";
  const driveEmbedUrl = "https://drive.google.com/file/d/1JREF4L8YjfKo6E-QgGD818_EVMNooxtX/preview";

  const phases: TimelinePhase[] = [
    {
      number: "01",
      title: "Fase 1: Creación",
      subtitle: "Sentando las bases e identidad de la comunidad.",
      milestones: [
        "Definición formal de la Misión, Visión y Valores de la comunidad.",
        "Lanzamiento estratégico en canales clave: Telegram, Twitter, Instagram, Clubhouse, YouTube y Audius.",
        "Diseño y despliegue de una estrategia robusta de marketing orgánico.",
        "Conformación e integración inicial del equipo de trabajo y colaboradores."
      ]
    },
    {
      number: "02",
      title: "Fase 2: Crecimiento",
      subtitle: "Construyendo engagement y dinámicas recurrentes.",
      milestones: [
        "Establecimiento de agenda regular: video chats, espacios de voz, spaces, talleres y sesiones de Q&A.",
        "Implementación del sistema de recompensas e incentivos para miembros proactivos.",
        "Invitación a ponentes expertos de primer nivel en DeFi, trading y blockchain."
      ]
    },
    {
      number: "03",
      title: "Fase 3: Networking",
      subtitle: "Alianzas y creación de recursos premium nativos.",
      milestones: [
        "Asociaciones estratégicas con otras comunidades Web3 de alto impacto para expandir alcance.",
        "Creación de contenido educativo premium nativo (tutoriales paso a paso y guías prácticas).",
        "Lanzamiento de secciones de noticias actualizadas y análisis exhaustivos de otros proyectos cripto."
      ]
    },
    {
      number: "04",
      title: "Fase 4: Consolidación",
      subtitle: "Distribución meritocrática y proyección internacional.",
      milestones: [
        "Establecimiento de un fondo o capital común distribuido por mérito entre colaboradores y equipo.",
        "Consolidación de alianzas DeFi de alto nivel con exchanges y protocolos globales.",
        "Expansión global del ecosistema para dar soporte completo a la adopción Web3 de habla hispana."
      ]
    }
  ];

  return (
    <div className={styles.container}>
      <motion.div 
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.titleArea}>
          <h1>Whitepaper Oficial</h1>
          <p>Explora de forma visual e interactiva la ruta de desarrollo y la visión técnica de Crypto Finanzas.</p>
        </div>
        
        <a 
          href={driveViewUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className={styles.externalLink}
        >
          <ExternalLink size={18} />
          Abrir en Google Drive
        </a>
      </motion.div>

      {/* Programmatic Roadmap Timeline Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className={styles.timelineSection}
      >
        <div className={styles.rolePill}>Roadmap</div>
        <h2 className={styles.timelineTitle}>Ruta de Desarrollo Ecosistema Web3</h2>
        
        <div className={styles.timelineContainer}>
          {/* Vertical track line */}
          <div className={styles.timelineLine} />
          
          {phases.map((phase, idx) => (
            <motion.div 
              key={phase.number}
              className={styles.timelineItem}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              {/* Pulsing indicator node */}
              <div className={styles.timelineNode} />
              
              {/* Number Badge */}
              <div className={styles.phaseNumber}>
                {phase.number}
              </div>
              
              {/* Content area */}
              <div className={styles.phaseContent}>
                <h3>{phase.title}</h3>
                <span className={styles.phaseDescription}>{phase.subtitle}</span>
                
                <ul className={styles.milestonesList}>
                  {phase.milestones.map((milestone, mIdx) => (
                    <li key={mIdx}>{milestone}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Accordion container for the official Google Drive iframe viewer */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={styles.pdfAccordion}
      >
        <div 
          className={styles.pdfHeader}
          onClick={() => setShowPdf(!showPdf)}
        >
          <div className={styles.pdfTitle}>
            <FileText size={22} className={showPdf ? styles.glowingIcon : ''} style={{ color: '#00c6ff' }} />
            <span>Documento Técnico Original (PDF)</span>
          </div>
          
          <button className={styles.toggleButton}>
            {showPdf ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                Ocultar Visor <ChevronUp size={16} />
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                Mostrar Visor <ChevronDown size={16} />
              </span>
            )}
          </button>
        </div>

        <AnimatePresence>
          {showPdf && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              style={{ overflow: 'hidden' }}
            >
              <div className={styles.iframeWrapper}>
                {isLoading && (
                  <div className={styles.loader}>
                    <div className={styles.spinner}></div>
                    <p>Conectando con Google Drive...</p>
                  </div>
                )}
                <iframe 
                  src={driveEmbedUrl}
                  className={styles.iframe}
                  allow="autoplay"
                  onLoad={() => setIsLoading(false)}
                  title="Whitepaper PDF"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
