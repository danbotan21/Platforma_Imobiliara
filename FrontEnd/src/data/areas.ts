import type { Area } from '@/types/domain'
import { photos } from './photos'

export const areas: Area[] = [
  {
    slug: 'centru',
    name: 'Centru',
    summary: 'Aproape de tot, cu prețuri pe măsură.',
    description:
      'Sectorul cu cele mai multe instituții, birouri, cafenele și parcuri: Valea Morilor, Grădina Publică și Valea Trandafirilor sunt la câteva minute. Blocurile vechi din cărămidă stau alături de complexe rezidențiale noi. Parcarea este cea mai mare problemă a zonei.',
    center: [28.835, 47.024],
    medianRent: 560,
    medianSalePerSqm: 1780,
    scores: { transport: 4.8, greenery: 4.2, quiet: 2.9, services: 4.9 },
    highlights: [
      'Parcurile Valea Morilor și Valea Trandafirilor',
      'Universități și licee',
      'Parcare dificilă seara',
    ],
    image: photos.areaCentru,
  },
  {
    slug: 'botanica',
    name: 'Botanica',
    summary: 'Sector mare și echilibrat, bun pentru familii.',
    description:
      'Bulevardele Dacia și Decebal leagă sectorul de centru și de aeroport. Are multe blocuri din anii ’70–’80, dar și complexe noi pe sxtrada Grenoble. Grădina Botanică și Parcul Dendrariu sunt aproape.',
    center: [28.852, 46.988],
    medianRent: 430,
    medianSalePerSqm: 1180,
    scores: { transport: 4.4, greenery: 4.0, quiet: 3.6, services: 4.3 },
    highlights: [
      'Grădina Botanică',
      'Acces rapid spre aeroport',
      'Piețe și centre comerciale mari',
    ],
    image: photos.areaBotanica,
  },
  {
    slug: 'buiucani',
    name: 'Buiucani',
    summary: 'Liniștit, verde și cu multe construcții noi.',
    description:
      'Sector rezidențial cu acces rapid la centru. Zona Alba Iulia și Ion Creangă s-a dezvoltat mult în ultimii ani, cu blocuri noi și parcări subterane. Parcul La Izvor este aproape.',
    center: [28.79, 47.036],
    medianRent: 450,
    medianSalePerSqm: 1290,
    scores: { transport: 4.0, greenery: 4.4, quiet: 4.1, services: 3.8 },
    highlights: ['Parcul La Izvor', 'Multe blocuri noi', 'Mai puțin trafic decât în centru'],
    image: photos.areaBuiucani,
  },
  {
    slug: 'riscani',
    name: 'Râșcani',
    summary: 'Studențesc, bine conectat, cu prețuri moderate.',
    description:
      'Bulevardul Moscova și strada Studenților concentrează blocuri de toate vârstele. Zona are multe cămine și universități, transport frecvent și parcul Râșcani.',
    center: [28.862, 47.052],
    medianRent: 400,
    medianSalePerSqm: 1120,
    scores: { transport: 4.5, greenery: 3.7, quiet: 3.4, services: 4.1 },
    highlights: ['Universitatea Tehnică', 'Transport frecvent spre centru', 'Prețuri moderate'],
    image: photos.areaRiscani,
  },
  {
    slug: 'ciocana',
    name: 'Ciocana',
    summary: 'Cele mai accesibile prețuri din oraș.',
    description:
      'Sector rezidențial construit în mare parte în anii ’80, cu bulevarde largi și multe spații verzi între blocuri. Este mai departe de centru, dar transportul este direct și frecvent.',
    center: [28.893, 47.04],
    medianRent: 360,
    medianSalePerSqm: 980,
    scores: { transport: 3.9, greenery: 4.1, quiet: 4.0, services: 3.7 },
    highlights: [
      'Prețuri accesibile',
      'Spații verzi între blocuri',
      'Trafic intens pe bulevardul Mircea cel Bătrân',
    ],
    image: photos.areaCiocana,
  },
]
