import type { Profile, Choice } from './api'

export function MatchScore({ student, skills, filieres }: { student: Profile['etudiant']; skills: Choice[]; filieres: Choice[] }) {
  if (!student) return null
  if (!skills.length) return <p className="muted">Score indisponible : aucune compétence demandée.</p>
  const owned = skills.filter(s => student.competences.some(c => c.id === s.id))
  const missing = skills.filter(s => !owned.includes(s))
  const sameField = filieres.some(f => f.libelle === student.filiereLibelle)
  const score = Math.round(60 * owned.length / skills.length + (sameField ? 40 : 0))
  return <div className="match">
    <span className="ring" style={{ background: `conic-gradient(#f5b82e ${score}%, var(--sh-soft) 0)` }}><b>{score}%</b></span>
    <div><strong>Compatibilité</strong>
      <small>Compétences {owned.length}/{skills.length} · Filière {sameField ? 'correspondante' : 'différente'}</small>
      {missing.length > 0 && <small>À renforcer : {missing.map(s => s.libelle).join(', ')}</small>}</div>
  </div>
}

export function Deadline({ date }: { date: string }) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(new Date())
  const left = Math.round((Date.parse(date.slice(0, 10)) - Date.parse(today)) / 86400000)
  if (Number.isNaN(left)) return null
  const [level, text] = left < 0 ? ['closed', 'Clôturée'] : left <= 3 ? ['urgent', left === 0 ? 'Dernier jour' : `Urgent : ${left} j`]
    : left <= 10 ? ['soon', `Bientôt : ${left} j`] : ['calm', `${left} j restants`]
  const filled = left < 0 ? 100 : Math.max(5, 100 - Math.min(left, 30) / 30 * 100)
  return <div className={`deadline ${level}`}><span>{text}</span><i aria-hidden="true"><b style={{ width: `${filled}%` }} /></i></div>
}
