import type { User } from '@/types/domain'

/**
 * Demo accounts. Each one shows a different side of the platform:
 * Ana searches, Victor rents out his own apartments, Irina is an agent,
 * Elena moderates the platform.
 */
export const users: User[] = [
  {
    id: 'u-ana',
    name: 'Ana Munteanu',
    initials: 'AM',
    email: 'ana@demo.md',
    phone: '+373 69 123 456',
    type: 'person',
    isAdmin: false,
    verified: true,
    responseTime: '—',
    memberSince: '2025-03',
  },
  {
    id: 'u-victor',
    name: 'Victor Iordache',
    initials: 'VI',
    email: 'victor@demo.md',
    phone: '+373 79 555 210',
    type: 'person',
    isAdmin: false,
    verified: true,
    responseTime: 'în aproximativ 2 ore',
    memberSince: '2024-06',
  },
  {
    id: 'u-irina',
    name: 'Irina Ciobanu',
    initials: 'IC',
    email: 'irina@demo.md',
    phone: '+373 68 400 900',
    type: 'agent',
    isAdmin: false,
    verified: true,
    agency: 'Nord Imobil',
    responseTime: 'în aproximativ 30 de minute',
    memberSince: '2023-11',
  },
  {
    id: 'u-mihai',
    name: 'Mihai Rusu',
    initials: 'MR',
    email: 'mihai@demo.md',
    phone: '+373 60 777 314',
    type: 'person',
    isAdmin: false,
    verified: false,
    responseTime: 'în aceeași zi',
    memberSince: '2026-02',
  },
  {
    id: 'u-elena',
    name: 'Elena Popa',
    initials: 'EP',
    email: 'elena@demo.md',
    phone: '+373 22 000 111',
    type: 'person',
    isAdmin: true,
    verified: true,
    responseTime: '—',
    memberSince: '2023-01',
  },
]

/** Accounts offered as one-click logins on the sign-in page. */
export const demoAccounts = [
  { userId: 'u-ana', label: 'Caută o locuință' },
  { userId: 'u-victor', label: 'Proprietar cu anunțuri' },
  { userId: 'u-irina', label: 'Agent imobiliar' },
  { userId: 'u-elena', label: 'Administrator' },
] as const
