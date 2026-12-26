import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { MotionConfig, motion } from 'motion/react'
import { Briefcase, Building2, ClipboardCheck, FileSignature, GraduationCap, Pin, Presentation, Target, UserCheck } from 'lucide-react'
import { Collage } from './Collage'
import './landing.css'

const show = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .2 }, transition: { duration: .6 } }
const icons = [GraduationCap, Building2, UserCheck, ClipboardCheck]
const steps = [
  { Icon: Briefcase, title: 'Candidature', text: 'Choisir une offre et postuler.' },
  { Icon: FileSignature, title: 'Convention', text: 'La déposer et suivre sa validation.' },
  { Icon: Target, title: 'Stage', text: 'Avancer avec un encadrant.' },
  { Icon: Presentation, title: 'Soutenance', text: 'Présenter son travail à la date planifiée.' },
]

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

const actors = [
  ['Étudiant', 'Postule, confirme son stage et suit sa convention.'],
  ['Entreprise', 'Publie ses offres et choisit ses stagiaires.'],
  ['Enseignant', 'Encadre et suit l’avancement.'],
  ['Coordinateur', 'Valide les conventions et planifie les soutenances.'],
]

export function Landing({ brand, children }: { brand: ReactNode; children: ReactNode }) {
  useEffect(() => {
    if (/^#(connexion|inscription)/.test(location.hash)) go('acces')
  }, [])
  return <MotionConfig reducedMotion="user"><div className="jx anim">
    <header>{brand}
      <nav aria-label="Présentation">
        <button type="button" onClick={() => go('reseau')}>Qui est relié</button>
        <button type="button" className="solid" onClick={() => go('acces')}>Se connecter</button>
      </nav>
    </header>
    <main>
      <section className="hero">
        <h1 aria-label="D’étudiant à professionnel, un stage à la fois">{'D’étudiant à professionnel, un stage à la fois'.split(' ').map((word, i) =>
          <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: i * .08 }}>{word} </motion.span>)}</h1>
        <p>Candidature, convention, suivi et soutenance au même endroit, à l’ENSA Khouribga.</p>
        <button type="button" className="solid" onClick={() => go('acces')}>Trouver mon stage</button>
        <Collage />
      </section>

      <div className="ribbon" aria-hidden="true"><div>{[0, 1].map(n => <span key={n}>Candidature ✦ Convention ✦ Suivi ✦ Soutenance ✦ ENSA Khouribga ✦ </span>)}</div></div>

      <section className="how">
        <motion.h2 {...show}>De la candidature à la soutenance</motion.h2>
        <div className="pins">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12 35C25 35 25 65 38 65S50 35 62 35 75 65 88 65" /></svg>
          {steps.map(({ Icon, title, text }, i) => <motion.article key={title} initial={{ opacity: 0, y: 60, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? -4 : 4 }}
            whileHover={{ rotate: 0, scale: 1.06 }} viewport={{ once: true }} transition={{ type: 'spring', delay: i * .12 }}>
            <Pin aria-hidden="true" /><div><Icon aria-hidden="true" /><b>0{i + 1}</b><h3>{title}</h3><p>{text}</p></div>
          </motion.article>)}
        </div>
      </section>

      <section id="reseau" className="board">
        <h2>Une application qui réunit tout le monde</h2>
        <div className="canvas">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M22 22Q45 25 50 50M78 22Q55 25 50 50M22 78Q45 75 50 50M78 78Q55 75 50 50" />
          </svg>
          <strong>StageENSA</strong>
          {actors.map(([name, text], i) => { const Icon = icons[i]; return <motion.article key={name} {...show} whileHover={{ y: -8 }}><Icon aria-hidden="true" /><h3>{name}</h3><p>{text}</p></motion.article> })}
        </div>
      </section>

      <section id="acces" className="access">
        <div><h2>Votre parcours commence ici</h2><p>Étudiants et entreprises peuvent créer un compte.</p></div>
        {children}
      </section>
    </main>
    <footer>Gestion des stages, ENSA Khouribga, Université Sultan Moulay Slimane</footer>
  </div></MotionConfig>
}
