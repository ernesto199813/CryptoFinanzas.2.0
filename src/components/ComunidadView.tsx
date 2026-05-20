'use client';

import React from 'react';
import { motion } from 'framer-motion';
import styles from '@/styles/ComunidadView.module.css';

export default function ComunidadView() {
  return (
    <div className={styles.container}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className={styles.LC}>La Comunidad</h1>
        <p className={styles.introText}>
          La tecnología blockchain desde su surgimiento se ha presentado ante la sociedad como una gran innovación y alternativa para un conjunto de problemas existentes a nivel social, cultural, económico y político.
        </p>
        <p className={styles.introText} style={{ marginTop: '1rem' }}>
          Debido a esto aquellas personas que dedican su tiempo en educar y otorgar herramientas de aprendizaje entorno a esta tecnología suelen ser de muchísima ayuda a la hora de facilitar el entendimiento de la misma, nosotros somos una comunidad fundada para lograr que la transición a esta nueva era que inició gracias a la blockchain sea más cómoda y llevadera.
        </p>
        <p className={styles.introText} style={{ marginTop: '1rem' }}>
          Crypto Finanzas nace como un proyecto inesperado y al principio bastante improvisado, consistiendo a priori en un simple grupo de telegram en el cual sus founders &quot;Vazrom&quot; y &quot;CryptoMar&quot; compartían aquellos conocimientos que iban adquiriendo referente a las criptomonedas y tecnología blockchain, sin embargo, con el transcurso de los años a medida que se adentraban a profundidad en el entorno de las comunidades web3 comprendieron el enfoque y la realidad que yace en una comunidad para llevar a cabo el objetivo de una adopción de estas tecnologías emergentes, dando así el 19 de mayo de 2021 la creación de la comunidad como hoy en día la conocemos.
        </p>
        <p className={styles.introText} style={{ marginTop: '1rem' }}>
          Esta consta de una variedad de herramientas a disposición de los miembros que la conforman, entre las cuales pueden encontrar:
        </p>
      </motion.div>

      {/* Card 1: Herramientas - Grupo de Telegram */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={styles.telegramSection}
      >
        <div className={styles.rolePill}>Herramientas</div>
        
        <div className={styles.titleTelegram}>
          <h3>Grupo de Telegram</h3>
        </div>
        <p className={styles.parrafoTelegram}>
          Posee un conjunto de apartados que abordan diversos tópicos, entre ellos:
        </p>
        <ul className={styles.telegramList}>
          <li>
            <strong>El apartado de noticias:</strong>
            <span>En el cual encontraran las noticias más relevantes del ecosistema tomadas desde las fuentes informativas más fiables como Cointelegraph, BeinCrypto, CriptoInforme.</span>
          </li>
          <li>
            <strong>Anuncios:</strong>
            <span>Acá los miembros cuentan con la información de primera mano referente a eventos presenciales o virtuales que se vayan a llevar a cabo en la comunidad, como a su vez notificaciones con respecto a sucesos o información específica de interés general.</span>
          </li>
          <li>
            <strong>Tasas de cambios:</strong>
            <span>Los miembros encontraran de forma sencilla y practica la información referente a las tasas de cambio del dólar y de diversas divisas según fuentes verídicas como el banco central de cada país con la finalidad de facilitar la toma de decisión al momento de realizar un intercambio p2p.</span>
          </li>
          <li>
            <strong>Cotizaciones de criptoactivos:</strong>
            <span>En este apartado los miembros de la comunidad tienen acceso a las cotizaciones diarias de las principales criptomonedas del mercado según CoinMarketCap.</span>
          </li>
          <li>
            <strong>Conversatorios:</strong>
            <span>En este apartado podrán encontrar todos los chats de voz y vídeo chats que se realicen en la comunidad y se suban a las distintas plataformas de streaming.</span>
          </li>
          <li>
            <strong>Cursos, Workshops y Talleres:</strong>
            <span>En el siguiente apartado podrán encontrar información con respecto a una gran variedad de cursos, Workshops y talleres, tanto gratuitos como pagos, relacionados al área web3 (economía, finanzas, criptomonedas, trading y más).</span>
          </li>
          <li>
            <strong>Polaris:</strong>
            <span>En este apartado los miembros de la comunidad podrán visualizar el contenido subido destinado exclusivamente para la página Polaris.</span>
          </li>
          <li>
            <strong>Proyectos web3:</strong>
            <span>En este apartado los miembros de Crypto Finanzas tendrán la libertad de poder dar a conocer con la comunidad sobre los proyectos que estén desarrollando, emprendiendo o en los cuales estén participando dentro del ecosistema.</span>
          </li>
          <li>
            <strong>Crypto Conceptos:</strong>
            <span>En el siguiente apartado, encontrarán una gran variedad de conceptos y terminologías utilizadas dentro del ecosistema web3 explicadas de la forma más sencilla para su fácil compresión.</span>
          </li>
          <li>
            <strong>Tutoriales:</strong>
            <span>Este apartado está destinado para visualizar los diversos tutoriales que realizamos para la comunidad.</span>
          </li>
          <li>
            <strong>Campañas/Airdrops:</strong>
            <span>Este, uno de los últimos pero no menos importante, permite a los miembros tener acceso a las diversas campañas, eventos y airdrops que se estén llevando a cabo en los distintos exchanges. Ya que esto también es una forma de facilitar y dar a conocer como generar ingresos en criptos utilizando las diversas herramientas que nos ofrecen las plataformas de intercambiado y comercialización de criptoactivos.</span>
          </li>
          <li>
            <strong>Becas Axie:</strong>
            <span>Este apartado está destinado a gestionar las becas otorgadas por la comunidad de Crypto Finanzas en el juego NFT play to earn de Axie Infinity.</span>
          </li>
          <li>
            <strong>Eventos presenciales:</strong>
            <span>En este apartado podrán tener acceso total a todos los diversos eventos presenciales que se estén realizando a nivel de LATAM entorno a conocimiento de web3.</span>
          </li>
        </ul>
      </motion.div>

      {/* Card 2: Canal de Telegram */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={styles.telegramSection}
      >
        <div className={styles.rolePill}>Canal de Estrategias</div>

        <div className={styles.titleTelegram}>
          <h3>Canal de Telegram</h3>
        </div>
        <p className={styles.parrafoTelegram}>
          Este fue creado con la finalidad de facilitarle a los miembros de la comunidad las diversas actividades que pueden realizar para obtener un ingreso en criptomonedas sin requerir estrictamente de la inversión de capital, ya que bien sabemos que a priori muchos por desconocimiento o inseguridad no desean arriesgar su capital en este nuevo mercado financiero, es por ello, que en este canal compartimos diversas faucets, airdrops, giveaways y códigos de cripto box, sobre rojos y más de diversos exchanges y plataformas que permiten obtener recompensas en criptoactivos de forma gratuita y sencilla.
        </p>
      </motion.div>

      {/* Card 3: Misión Visión Grid */}
      <div className={styles.missionVisionGrid}>
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className={styles.mission}
        >
          <h2>Misión</h2>
          <p>
            Nuestra misión es contribuir con la sociedad facilitando la adopción y el entendimiento de las nuevas tecnologías emergentes como la blockchain, compartiendo todos aquellos conocimientos que poseemos entorno al ecosistema web3 mediante diversas herramientas educativas, proporcionando un espacio inclusivo para la colaboración y el aprendizaje que permite la retroalimentación de conocimiento entre los miembros que conforman la comunidad.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className={styles.vision}
        >
          <h2>Visión</h2>
          <p>
            Aspiramos trabajando con constancia y dedicación a crear un mundo en el que las criptomonedas conformen una parte integral del sistema financiero global, permitiendo transacciones seguras, eficientes y transparentes, así como un acceso equitativo a servicios financieros para todas las personas.
          </p>
          <p style={{ marginTop: '0.75rem' }}>
            Queremos ser líderes en la creación de una comunidad que permita a los entusiastas, los inversores y los curiosos, aprender, interactuar y contribuir al crecimiento sostenible del ecosistema web3.
          </p>
        </motion.div>
      </div>

      {/* Card 4: Valores */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={styles.values}
      >
        <div className={styles.rolePill}>Valores</div>

        <h2>Nuestros Valores</h2>
        <ul className={styles.valuesList}>
          <li>
            <strong>Transparencia</strong>
            Fomentamos la transparencia y la honestidad en todas las transacciones y operaciones relacionadas como comunidad.
          </li>
          <li>
            <strong>Seguridad</strong>
            Priorizamos la protección de activos y datos que deben llevar a cabo los usuarios mediante el uso de las nuevas tecnologías.
          </li>
          <li>
            <strong>Descentralización</strong>
            Promovemos la descentralización y la autonomía en la toma de decisiones, empoderando a nuestros miembros en el ecosistema.
          </li>
        </ul>
      </motion.div>
    </div>
  );
}
