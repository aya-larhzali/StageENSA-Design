import { useState } from 'react'
import type { ReactNode } from 'react'
import { motion, MotionConfig } from 'motion/react'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { createColumnHelper, flexRender, getCoreRowModel, getFilteredRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table'
import type { SortingState } from '@tanstack/react-table'
import { ArrowUpRight, CalendarClock, Check, FileSignature, Send } from 'lucide-react'
import type { Page } from './api'
import type { Application } from './internships'
import { Feedback, Loading, useData } from './ui'
import './tw.css'

type Student = { candidaturesActives: number; conventions: { id: number; numero: string | null; statut: string }[];
  echeances: { type: string; id: number; titre: string; date: string }[] }
const labels: Record<string, string> = { SOUMISE: 'Soumise', EN_EXAMEN: 'En examen', ENTRETIEN: 'Entretien', ACCEPTEE: 'Acceptée', REFUSEE: 'Refusée', RETIREE: 'Retirée', CONFIRMEE: 'Confirmée', ANNULEE: 'Annulée', EXPIREE: 'Expirée' }
const day = new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeZone: 'Africa/Casablanca' })
const col = createColumnHelper<Application>()
const columns = [
  col.accessor('offre', { header: 'Offre', cell: c => <a href={`#candidatures/${c.row.original.id}`}>{c.getValue()}</a> }),
  col.accessor('entreprise', { header: 'Entreprise' }),
  col.accessor(row => labels[row.statut] ?? row.statut, { id: 'statut', header: 'Statut', cell: c => <span className="rounded-full bg-blue-600/10 px-3 py-1 font-bold">{c.getValue()}</span> }),
  col.accessor('deposeeLe', { header: 'Déposée le', cell: c => day.format(new Date(c.getValue())) }),
]
const route = (type: string) => type === 'SOUTENANCE' ? '#soutenances/' : ['RAPPORT', 'SIGNATURE'].includes(type) ? '#conventions/' : '#candidatures/'

function Panel({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
    className={`min-w-0 rounded-2xl border border-solid border-(--line-sb) bg-(--surface-sb) p-5 text-(--ink-sb) shadow-lg shadow-blue-950/5 ${className}`}>
    <h2 className="m-0 mb-4 text-lg">{title}</h2>{children}</motion.section>
}

export function StudentBoard() {
  const summary = useData<Student>('/dashboard/student')
  const list = useData<Page<Application>>('/applications?page=0')
  const [sorting, setSorting] = useState<SortingState>([])
  const [search, setSearch] = useState('')
  const rows = list?.data?.content ?? []
  const table = useReactTable({ data: rows, columns, state: { sorting, globalFilter: search }, onSortingChange: setSorting, onGlobalFilterChange: setSearch,
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getFilteredRowModel: getFilteredRowModel() })
  if (!summary) return <Loading>Chargement du suivi…</Loading>
  const data = summary.data
  if (!data) return <Feedback error={summary.error} />
  const signed = data.conventions.filter(c => c.statut === 'SIGNEE').length
  const steps = [
    ['Candidature', data.candidaturesActives > 0 || data.conventions.length > 0],
    ['Convention', data.conventions.length > 0],
    ['Signature', signed > 0],
    ['Soutenance planifiée', data.echeances.some(e => e.type === 'SOUTENANCE')],
  ] as const
  const chart = Object.entries(labels).slice(0, 5).map(([key, name]) => ({ name, total: rows.filter(r => r.statut === key).length }))
  const cards = [
    { label: 'Candidatures en cours', value: data.candidaturesActives, href: '#candidatures', Icon: Send },
    { label: 'Conventions signées', value: signed, href: '#conventions', Icon: FileSignature },
    { label: 'Échéances à venir', value: data.echeances.length, href: data.echeances[0] ? route(data.echeances[0].type) + data.echeances[0].id : '#soutenances', Icon: CalendarClock },
  ]
  return <MotionConfig reducedMotion="user"><div className="sb grid gap-5">
    <motion.ol aria-label="Ma ligne de stage" className="m-0 grid list-none grid-cols-2 gap-3 rounded-2xl bg-linear-to-r from-[#101b45] to-[#24356f] p-5 text-white md:grid-cols-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {steps.map(([name, done], i) => <li key={name}>
        <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-white/20"><motion.div className="h-full bg-[#f5b82e]" initial={{ width: 0 }} animate={{ width: done ? '100%' : '0%' }} transition={{ delay: i * .2 }} /></div>
        <span className="flex items-center gap-2 font-bold">{done ? <Check size={18} aria-hidden="true" /> : i + 1} {name}</span>
        <small className="opacity-80">{done ? 'Atteint' : 'À venir'}</small></li>)}
    </motion.ol>
    <div className="grid gap-4 md:grid-cols-3">{cards.map(({ label, value, href, Icon }) =>
      <motion.a key={label} whileHover={{ y: -5 }} href={href} className="flex items-center gap-4 rounded-2xl border border-solid border-(--line-sb) bg-(--surface-sb) p-5 text-(--ink-sb) no-underline">
        <span className="rounded-xl bg-[#f5b82e] p-3 text-[#101b45]"><Icon aria-hidden="true" /></span>
        <span className="flex-1"><strong className="block text-3xl">{value}</strong>{label}</span><ArrowUpRight aria-hidden="true" /></motion.a>)}</div>
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="Statuts de mes candidatures récentes" className="lg:col-span-2">
        <Feedback error={list?.error} />
        {!list ? <Loading /> : rows.length ? <div className="h-64" role="img" aria-label={chart.map(x => `${x.name} : ${x.total}`).join(', ')}>
          <ResponsiveContainer><PieChart><Pie data={chart.filter(x => x.total)} dataKey="total" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>
            {chart.filter(x => x.total).map((x, i) => <Cell key={x.name} fill={['#101b45', '#f5b82e', '#101b45', '#64749f', '#fcd97a'][i % 5]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
          : <p>Aucune candidature pour le moment. <a href="#offres">Voir les offres</a></p>}
      </Panel>
      <Panel title="Prochaines échéances">{data.echeances.length ? <ul className="m-0 grid list-none gap-3 p-0">{data.echeances.map(e =>
        <li key={e.type + e.id} className="border-0 border-l-4 border-solid border-[#f5b82e] pl-3"><a href={route(e.type) + e.id}>{e.titre}</a><small className="block text-(--mute-sb)">{day.format(new Date(e.date))}</small></li>)}</ul>
        : <p>Aucune échéance programmée.</p>}</Panel>
    </div>
    <Panel title="Mes candidatures récentes">
      <input type="search" aria-label="Rechercher dans le tableau" placeholder="Rechercher une offre ou une entreprise" value={search} onChange={e => setSearch(e.currentTarget.value)} />
      <div className="mt-3 overflow-x-auto"><table className="w-full border-collapse text-left">
        <thead>{table.getHeaderGroups().map(g => <tr key={g.id}>{g.headers.map(h => <th key={h.id} className="p-3" aria-sort={h.column.getIsSorted() === 'asc' ? 'ascending' : h.column.getIsSorted() === 'desc' ? 'descending' : 'none'}>
          <button type="button" onClick={h.column.getToggleSortingHandler()}>{flexRender(h.column.columnDef.header, h.getContext())} ↕</button></th>)}</tr>)}</thead>
        <tbody>{table.getRowModel().rows.map(r => <tr key={r.id} className="border-0 border-t border-solid border-(--line-sb)">{r.getVisibleCells().map(c => <td key={c.id} className="p-3">{flexRender(c.column.columnDef.cell, c.getContext())}</td>)}</tr>)}</tbody>
      </table></div>
      {list && !table.getRowModel().rows.length && <p>Aucun résultat.</p>}
      <a href="#candidatures">Voir toutes mes candidatures</a>
    </Panel>
  </div></MotionConfig>
}
