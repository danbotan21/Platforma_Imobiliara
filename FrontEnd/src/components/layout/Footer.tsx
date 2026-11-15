import { Link } from 'react-router'
import { Logo } from './Logo'

const columns = [
  {
    title: 'Caută',
    links: [
      { to: '/chirie', label: 'Apartamente de închiriat' },
      { to: '/cumpara', label: 'Apartamente de vânzare' },
      { to: '/verifica', label: 'Verifică o locuință' },
      { to: '/recenzii', label: 'Recenzii' },
      { to: '/comparatie', label: 'Comparație' },
    ],
  },
  {
    title: 'Zone',
    links: [
      { to: '/zona/centru', label: 'Centru' },
      { to: '/zona/botanica', label: 'Botanica' },
      { to: '/zona/buiucani', label: 'Buiucani' },
      { to: '/zona/riscani', label: 'Râșcani' },
      { to: '/zona/ciocana', label: 'Ciocana' },
    ],
  },
  {
    title: 'Contribuie',
    links: [
      { to: '/publica', label: 'Publică un anunț' },
      { to: '/recenzie/noua', label: 'Scrie o recenzie' },
      { to: '/despre#surse', label: 'Cum verificăm datele' },
    ],
  },
  {
    title: 'Platforma',
    links: [
      { to: '/despre', label: 'Despre noi' },
      { to: '/ajutor', label: 'Ajutor și siguranță' },
      { to: '/termeni', label: 'Termeni' },
      { to: '/confidentialitate', label: 'Confidențialitate' },
    ],
  },
]

export function Footer() {
  return (
    <footer className='mt-auto bg-brand-900 text-white/80'>
      <div className='container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]'>
        <div>
          <Logo light />
          <p className='mt-4 max-w-xs text-sm'>
            Anunțuri, istoricul locuințelor și recenzii despre blocuri, ca să iei o decizie
            informată în Chișinău.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className='text-sm font-semibold text-white'>{column.title}</h2>
            <ul className='mt-3 space-y-2 text-sm'>
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className='hover:text-white hover:underline'>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className='border-t border-white/10'>
        <p className='container-page py-5 text-xs text-white/60'>
          © 2026 Locuința.md · Proiect demonstrativ: anunțurile, persoanele și prețurile sunt
          fictive.
        </p>
      </div>
    </footer>
  )
}
