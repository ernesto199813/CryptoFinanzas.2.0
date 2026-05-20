'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ExternalLink, ArrowUpRight } from 'lucide-react';
import styles from '@/styles/PartnerView.module.css';

interface FeatureItem {
  title: string;
  description: string;
}

interface PartnerData {
  title: string;
  pill: string;
  paragraphs: string[];
  sectionTitle?: string;
  features?: FeatureItem[];
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
}

export default function PartnerView() {
  const pathname = usePathname();

  // Normalize path keys
  const getPartnerKey = (): string => {
    if (pathname.includes('bingx')) return 'bingx';
    if (pathname.includes('polaris')) return 'polaris';
    if (pathname.includes('token-mithr')) return 'token_mithr';
    if (pathname.includes('isoverse')) return 'isoverse';
    if (pathname.includes('empresarios')) return 'empresarios';
    if (pathname.includes('grow-digital')) return 'grow_digital';
    return 'bingx';
  };

  const partnerKey = getPartnerKey();

  const partnerDb: Record<string, PartnerData> = {
    bingx: {
      title: "BingX",
      pill: "Exchange Partner Oficial",
      paragraphs: [
        "BingX es un exchange de criptomonedas líder, fundado en el año 2018, que presta servicio a más de 5 millones de usuarios en todo el mundo. Ofrece productos y servicios diversificados, incluidos spot, derivados, copy trading y gestión de activos, todos ellos diseñados para las necesidades cambiantes de los usuarios, desde principiantes hasta profesionales. BingX se compromete a proporcionar una plataforma fiable que dote a los usuarios de herramientas y funciones innovadoras para mejorar su destreza en el trading y su desenvolvimiento en el mercado cripto.",
        "A partir de agosto de 2023, BingX mantiene un acuerdo de colaboración estratégico con los fundadores de la comunidad Jonathan Chacón (Vazrom) y Ernesto Marchetti (CryptoMar), con el objetivo de incentivar el uso de la plataforma de forma práctica. Este acuerdo actúa como un pilar fundamental en los beneficios que ofrece nuestra comunidad, transformando el aprendizaje teórico en un desenvolvimiento práctico excelente.",
        "Si te encuentras interesado en aprender a usar esta plataforma y obtener los beneficios exclusivos por registrarte bajo la recomendación directa de los fundadores de la comunidad, haz clic en las opciones oficiales a continuación."
      ],
      primaryCtaText: "Vazrom Embajador BingX",
      primaryCtaLink: "https://bingx.com/partner/cryptovazrom",
      secondaryCtaText: "CryptoMar Embajador BingX",
      secondaryCtaLink: "https://bingx.com/partner/ernestomar"
    },
    polaris: {
      title: "Polaris",
      pill: "Ecosistema de Herramientas Web3",
      paragraphs: [
        "Conocido anteriormente como ChainDocs, Polaris es la evolución natural de un proyecto que comenzó con el propósito de ofrecer contenido investigativo de alto nivel sobre blockchain y Web3.",
        "Con el paso del tiempo, su creador, Mr. Wiki, descubrió un potencial mucho mayor, llevando a Polaris to convertirse en un ecosistema integral de herramientas diseñadas para facilitar el acceso a la información de manera rápida, eficiente y práctica, sin la necesidad de pasar por múltiples intermediarios."
      ],
      sectionTitle: "¿Qué ofrece Polaris?",
      features: [
        {
          title: "Acceso rápido a información",
          description: "Desde detalles minuciosos sobre airdrops hasta análisis de tokens, todo en un solo lugar centralizado."
        },
        {
          title: "Verificación en tiempo real",
          description: "Conexiones directas a Etherscan y BNB Scan para obtener datos de transacciones precisos y sin filtros."
        },
        {
          title: "Plataformas especializadas",
          description: "Desarrollo de soluciones blockchain a la medida, impulsadas en conjunto con el prestigioso equipo de Q_Soft."
        },
        {
          title: "Análisis de redes sociales",
          description: "Herramientas avanzadas para evaluar perfiles a profundidad, ofreciendo una ventaja única en el espacio actual."
        }
      ],
      primaryCtaText: "Obtener Código de Acceso",
      primaryCtaLink: "https://t.me/CF_Grupo"
    },
    token_mithr: {
      title: "Token MITHR",
      pill: "Sostenibilidad & Blockchain",
      paragraphs: [
        "Mejor conocido como MITHRANDIR, es un proyecto innovador que busca promover de manera decidida la sostenibilidad y el cuidado del medio ambiente a través del poder descentralizador de la tecnología blockchain.",
        "El ecosistema cuenta con su propio token de utilidad real, el MITHR TOKEN. Este activo se puede intercambiar directamente por noches de alojamiento en cabañas sustentables, contratar servicios especializados, comprar libros y eBooks de su propia editorial, comerciar en pools de intercambio como MinSwap y mucho más.",
        "En materia de Forestación, este proyecto impulsa actividades de recompensas directas para educar ambientalmente. Los usuarios en zonas urbanas reciben tokens por cultivar plantas en macetas en sus redes sociales, mientras que en zonas rurales se otorgan recompensas por la plantación física de árboles, uniendo la concienciación climática con la economía digital."
      ],
      sectionTitle: "¿Cuál es su misión?",
      features: [
        {
          title: "Reforestadores",
          description: "Reconocer, valorar y recompensar económicamente a personas que se dedican a repoblar terrenos con especies forestales."
        },
        {
          title: "Ambientalistas",
          description: "Incentivar de forma activa a las personas preocupadas por la calidad ambiental y la protección directa de nuestros ecosistemas."
        },
        {
          title: "Proyecto Amón",
          description: "Unificar iniciativas y voluntarios para impartir talleres presenciales de finanzas descentralizadas (DeFi) globalmente, del cual Crypto Finanzas es miembro."
        }
      ],
      primaryCtaText: "Visitar Mithrandir Project",
      primaryCtaLink: "https://www.mithr.io/index.html"
    },
    isoverse: {
      title: "Isoverse",
      pill: "Arquitectura & Sostenibilidad",
      paragraphs: [
        "La tecnología blockchain está transformando nuestra realidad cotidiana, e Isoverse es una muestra clara al unificar de manera brillante el diseño, la arquitectura arquitectónica y las tecnologías emergentes.",
        "Con un enfoque enteramente ecológico, Isoverse busca proyectar espacios vanguardistas y sostenibles que no solo respondan a necesidades estéticas y funcionales, sino que además promuevan la resiliencia y el cuidado medioambiental.",
        "Motivado por estos valores compartidos, a partir de diciembre de 2023, formalizamos una alianza y unificación de esfuerzos entre ambas comunidades para enriquecer y potenciar los beneficios educativos de nuestros miembros en el ecosistema Web3."
      ],
      sectionTitle: "Las Tres Áreas Clave de Isoverse",
      features: [
        {
          title: "Business",
          description: "Trabaja con partners mundiales para desarrollar soluciones de arquitectura, diseño y marketing sostenible y eco-amigable."
        },
        {
          title: "Academy",
          description: "Programas avanzados de capacitación personal en arquitectura, diseño, ecología comercial y herramientas Web3."
        },
        {
          title: "Foundation",
          description: "Proyectos sociales sin fines de lucro de regeneración urbana, arte y cultura para mejorar entornos naturales."
        }
      ],
      primaryCtaText: "Explorar Proyecto Isoverse",
      primaryCtaLink: "https://isoverseproject.com"
    },
    empresarios: {
      title: "Crypto Empresarios",
      pill: "Finanzas Descentralizadas & Comercio",
      paragraphs: [
        "Crypto Empresarios es un proyecto comunitario líder fundado por Juan Kassabji, un destacado entusiasta cripto. Nace ante la necesidad imperiosa de fomentar el aprendizaje de las tecnologías financieras y DeFi en los comercios tradicionales de habla hispana, facilitando la transición hacia un modelo descentralizado.",
        "La comunidad tiene como misión primordial educar, formar y estructurar programas para comerciantes y emprendedores, permitiéndoles asimilar e implementar las ventajas reales del ecosistema Web3 en su facturación cotidiana.",
        "Esta visión unificada y profundamente alineada con respecto al rol social de las comunidades blockchain motivó a Crypto Finanzas a entablar una alianza duradera con este gran proyecto."
      ],
      primaryCtaText: "Seguir en Twitter/X",
      primaryCtaLink: "https://x.com/CryptoEmps"
    },
    grow_digital: {
      title: "Grow Digital",
      pill: "Marketing Partner",
      paragraphs: [
        "Grow Digital es una destacada agencia de marketing digital integral que se especializa en crear campañas robustas y construir experiencias digitales transformadoras para potenciar marcas y negocios tradicionales en la economía blockchain.",
        "La agencia sobresale por su enfoque centrado en el cliente, sumergiéndose por completo en el sector comercial de cada proyecto para diseñar estrategias hechas a la medida, adaptadas perfectamente a la audiencia objetiva."
      ],
      sectionTitle: "Características de Grow Digital",
      features: [
        {
          title: "Creatividad Innovadora",
          description: "Enfoques altamente creativos que diferencian y hacen destacar a tu marca en mercados sumamente saturados."
        },
        {
          title: "Servicio Personalizado",
          description: "Inmersión profunda en la industria del cliente, estructurando estrategias adaptadas a necesidades comerciales puntuales."
        },
        {
          title: "Compromiso con la Excelencia",
          description: "Entrega constante de soluciones duraderas y de alta calidad para robustecer el éxito comercial a largo plazo."
        },
        {
          title: "Resultados Medibles",
          description: "Análisis exhaustivo de datos para medir el impacto de las campañas y ajustar estrategias de marketing en tiempo real."
        }
      ],
      primaryCtaText: "Conectar con Grow Digital",
      primaryCtaLink: "https://linktr.ee/GrowDigital_"
    }
  };

  const currentPartner = partnerDb[partnerKey] || partnerDb.bingx;

  return (
    <div className={styles.container}>
      <motion.div 
        className={styles.partnerCard}
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Unified Pill Badge */}
        <div className={styles.partnerBadge}>
          {currentPartner.pill}
        </div>

        {/* Unified Title */}
        <h1 className={styles.partnerTitle}>
          {currentPartner.title}
        </h1>

        {/* Description paragraphs */}
        <div className={styles.descriptionArea}>
          {currentPartner.paragraphs.map((paragraph, index) => (
            <p key={index}>
              {paragraph}
            </p>
          ))}
        </div>

        {/* Features lists if defined */}
        {currentPartner.features && (
          <div className={styles.featuresSection}>
            <h2 className={styles.sectionTitle}>
              {currentPartner.sectionTitle || "Lo Que Ofrece"}
            </h2>
            <div className={styles.featuresGrid}>
              {currentPartner.features.map((feature, idx) => (
                <div key={idx} className={styles.featureCard}>
                  <strong>{feature.title}</strong>
                  <span>{feature.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Call to action buttons */}
        <div className={styles.actionArea}>
          <a 
            href={currentPartner.primaryCtaLink}
            target="_blank" 
            rel="noopener noreferrer" 
            className={styles.ctaButton}
          >
            {currentPartner.primaryCtaText}
            <ArrowUpRight size={18} />
          </a>

          {currentPartner.secondaryCtaLink && (
            <a 
              href={currentPartner.secondaryCtaLink}
              target="_blank" 
              rel="noopener noreferrer" 
              className={styles.ctaSecondary}
            >
              {currentPartner.secondaryCtaText}
              <ExternalLink size={16} />
            </a>
          )}
        </div>
      </motion.div>
    </div>
  );
}
