import { motion } from 'motion/react'
import campus from './assets/campus.png'
import campus2 from './assets/campus2.png'
import soutenance from './assets/photos/soutenance.png'
import diplome from './assets/photos/diplome.png'

const photos = [
  { src: campus2, alt: 'L’ENSA Khouribga', tilt: -7 },
  { src: soutenance, alt: 'Une soutenance devant le jury', tilt: 3 },
  { src: diplome, alt: 'La remise des diplômes à l’ENSA Khouribga', tilt: -4 },
  { src: campus, alt: 'L’entrée de l’école', tilt: 6 },
]

export function Collage() {
  return <div className="collage">
    {photos.map(({ src, alt, tilt }, i) => <motion.img key={alt} src={src} alt={alt}
      initial={{ opacity: 0, y: 40, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={{ rotate: 0, scale: 1.05, zIndex: 2 }} transition={{ delay: i * .1, type: 'spring' }} />)}
  </div>
}
