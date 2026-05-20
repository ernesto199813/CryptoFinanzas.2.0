'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Instagram, Twitter, ExternalLink } from 'lucide-react';
import styles from '@/styles/EquipoView.module.css';

export default function EquipoView() {
  return (
    <div className={styles.container}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className={styles.ET}>Equipo de trabajo</h1>
        <p className={styles.introText}>
          Una comunidad no es nada sin el grupo de personas que están detrás de ella trabajando de forma constante y dedicada en que la finalidad de creación, misión, visión, valores, normativas, la calidad del contenido e información compartida se lleven a cabo de la forma más eficiente posible para entregarle a los miembros que se unen a ella lo que esperan, merecen y buscan para aprender, sentirse constantemente incentivados y atraídos en formar parte de la misma.
        </p>
        <p className={styles.introText} style={{ marginTop: '1rem' }}>
          Es por ello que en Crypto Finanzas nos tomamos el tiempo de observar de forma meticulosa la activa participación de los miembros e ir conociendo sus habilidades, para así hacer una selección de quienes pueden y se sienten interesados en contribuir de una forma más directa con el desarrollo y evolución de la comunidad según las necesidades que posee.
        </p>
        <p className={styles.introText} style={{ marginTop: '1rem' }}>
          A continuación, les damos a conocer los roles que se desempeñan, las labores que realiza cada rol y quienes lo llevan a cabo o han llevado en el transcurso de la existencia de la comunidad.
        </p>
      </motion.div>

      {/* Card 1: Fundadores */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={styles.teamSectionCard}
      >
        <div className={styles.rolePill}>Fundadores</div>
        <p className={styles.roleDescription}>
          Son quienes tomaron la decisión e iniciativa de la creación de la comunidad, encargándose así de liderar y guiar el desarrollo de la misma, estableciendo la visión, misión y valores fundamentales. También son los responsables de crear un entorno seguro y acogedor para los miembros que la conforman, fomentando la participación activa y el compromiso de la comunidad, promoviendo la colaboración y el intercambio de ideas entre los miembros para que de esta manera pueda surgir una retroalimentación de conocimientos.
        </p>

        <div className={styles.cmMembersRow}>
          {/* Vazrom */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/vazrom_selfie.jpg" 
              alt="Vazrom" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>Vazrom</span>
            <span className={styles.cmPeriodTextIndividual}>Desde 2021</span>
            <div className={styles.socialLinks}>
              <a href="https://shre.ink/Vazrom" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <ExternalLink size={14} /> Linktree
              </a>
            </div>
          </div>

          {/* CryptoMar */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/cryptomar_selfie.jpg" 
              alt="CryptoMar" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>CryptoMar</span>
            <span className={styles.cmPeriodTextIndividual}>Desde 2021</span>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/cryptomar1998" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Instagram size={14} /> Instagram
              </a>
              <span className={styles.divider}>|</span>
              <a href="https://x.com/cryptomar1998" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Twitter size={14} /> Twitter
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Card 2: Moderadores */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={styles.teamSectionCard}
      >
        <div className={styles.rolePill}>Moderadores</div>
        <p className={styles.roleDescription}>
          Son miembros de la comunidad elegidos según su desempeño, aportes y actividad constante, con la finalidad de ejercer un rol de moderador para mantener un ambiente positivo, seguro y organizado dentro de la comunidad. Algunas de sus responsabilidades y funciones que suelen desempeñar son:
        </p>

        <div className={styles.subPoints}>
          <div className={styles.subPointItem}>
            <strong>Gestionar el contenido</strong>
            <span>Se encargan de revisar y aprobar o eliminar el contenido publicado por los miembros de la comunidad para asegurarse de que cumpla con las normas y reglas establecidas.</span>
          </div>
          <div className={styles.subPointItem}>
            <strong>Fomentar la participación</strong>
            <span>Incentivan la participación de los miembros mediante la creación de temas de conversación interesantes, preguntas, encuestas, etc.</span>
          </div>
          <div className={styles.subPointItem}>
            <strong>Resolver conflictos</strong>
            <span>En caso de que surjan disputas o conflictos entre los miembros, los moderadores intervienen de manera imparcial y buscan soluciones que promueven la armonía en la comunidad.</span>
          </div>
          <div className={styles.subPointItem}>
            <strong>Aplicar las normas</strong>
            <span>Cumplen las normas y reglas de la comunidad, garantizando un ambiente respetuoso y seguro para todos los miembros.</span>
          </div>
          <div className={styles.subPointItem}>
            <strong>Mantener el orden</strong>
            <span>Mantienen el orden en la comunidad, evitando spam, comportamientos inapropiados o cualquier actividad que pueda perjudicar la experiencia de los miembros.</span>
          </div>
          <div className={styles.subPointItem}>
            <strong>Brindar soporte</strong>
            <span>Ofrecen ayuda y orientación a los miembros en caso de dudas, preguntas o problemas relacionados con la comunidad.</span>
          </div>
        </div>

        <div className={styles.cmMembersRow}>
          {/* Jesus */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/jesus_selfie.jpg" 
              alt="Jesus" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>Jesus</span>
            <span className={styles.cmPeriodTextIndividual}>Periodo 2021-2022</span>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/jdgcastell" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Instagram size={14} /> Instagram
              </a>
              <span className={styles.divider}>|</span>
              <a href="https://x.com/srjesusc" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Twitter size={14} /> Twitter
              </a>
            </div>
          </div>

          {/* Yornay */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/yornay_selfie.jpg" 
              alt="Yornay" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>Yornay</span>
            <span className={styles.cmPeriodTextIndividual}>Periodo 2023-2024</span>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/yornaypuente" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Instagram size={14} /> Instagram
              </a>
            </div>
          </div>

          {/* Harry */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/harry_corporate.png" 
              alt="Harry" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>Harry</span>
            <span className={styles.cmPeriodTextIndividual}>Periodo 2023-2024</span>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/Harry" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Instagram size={14} /> Instagram
              </a>
            </div>
          </div>

          {/* Tav */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/tav_avatar.jpg" 
              alt="Tav" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>Tav</span>
            <span className={styles.cmPeriodTextIndividual}>Periodo 2023-2024</span>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/tavbejarano" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Instagram size={14} /> Instagram
              </a>
              <span className={styles.divider}>|</span>
              <a href="https://x.com/tavbejarano" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Twitter size={14} /> Twitter
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Card 3: Community Manager */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={styles.teamSectionCard}
      >
        <div className={styles.rolePill}>Community Manager</div>
        <p className={styles.roleDescription}>
          Es el miembro del team que se encarga de gestionar y representar a la comunidad en las redes sociales y otras plataformas.
        </p>
        
        <p style={{ fontWeight: '800', color: '#fff', fontSize: '1.1rem', zIndex: 1 }}>Sus principales funciones son:</p>
        <ul className={styles.bulletList}>
          <li>Crear y publicar contenido relevante de la comunidad en las redes sociales.</li>
          <li>Facilitar la comunicación entre los miembros de la comunidad y la empresa.</li>
          <li>Resolver problemas de la comunidad y garantizar la satisfacción de los miembros con los cuales se interactúa mediante las redes.</li>
          <li>Investigar y analizar las tendencias y necesidades de la comunidad.</li>
          <li>Contribuir al crecimiento y desarrollo de la comunidad.</li>
        </ul>

        <div className={styles.cmMembersRow}>
          {/* Isabella */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/isabella_selfie.jpg" 
              alt="Isabella Portrait" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>Isabella</span>
            <span className={styles.cmPeriodTextIndividual}>Periodo 2021-2022</span>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/isabellavalverde" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Instagram size={14} /> Instagram
              </a>
            </div>
          </div>

          {/* Chell */}
          <div className={styles.cmMemberColumn}>
            <img 
              src="/images/chell_avatar.png" 
              alt="Chell" 
              className={styles.cmAvatar} 
            />
            <span className={styles.cmMemberName}>Chell</span>
            <span className={styles.cmPeriodTextIndividual}>Periodo 2021-2022</span>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/x_rde" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Instagram size={14} /> Instagram
              </a>
              <span className={styles.divider}>|</span>
              <a href="https://x.com/mm_morens18?s=09" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <Twitter size={14} /> Twitter
              </a>
            </div>
          </div>
        </div>

        <div className={styles.cmPeriodText}>Periodo 2021-2022</div>
      </motion.div>
    </div>
  );
}
