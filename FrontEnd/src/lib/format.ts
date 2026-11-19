import type { DataSource, HistoryEventKind, ListingType, ReviewerRelation } from '@/types/domain'

const euro = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 })

/** €1.234 */
export function formatEuro(value: number): string {
  return `€${euro.format(value)}`
}

/** "€650/lună" for rent, "€79.500" for sale */
export function formatPrice(value: number, type: ListingType): string {
  return type === 'rent' ? `${formatEuro(value)}/lună` : formatEuro(value)
}

/** "+5,8%" / "−3,5%" */
export function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return `${sign}${Math.abs(value).toLocaleString('ro-RO', { maximumFractionDigits: 1 })}%`
}

export function percentChange(from: number, to: number): number {
  return ((to - from) / from) * 100
}

export function formatRating(value: number): string {
  return value.toLocaleString('ro-RO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

const months = [
  'ian.',
  'feb.',
  'mar.',
  'apr.',
  'mai',
  'iun.',
  'iul.',
  'aug.',
  'sept.',
  'oct.',
  'nov.',
  'dec.',
]

/** "2024-08" → "aug. 2024", "2026-11-14" → "14 nov. 2026" */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split(/[-T]/)
  const monthName = months[Number(month) - 1]
  if (!monthName) return iso
  return day ? `${Number(day)} ${monthName} ${year}` : `${monthName} ${year}`
}

/** "14 nov." */
export function formatShortDate(iso: string): string {
  const [, month, day] = iso.split('-')
  return `${Number(day)} ${months[Number(month) - 1]}`
}

/** "2026-11-10T09:05" → "09:05" */
export function formatTime(iso: string): string {
  return iso.split('T')[1]?.slice(0, 5) ?? ''
}

/** Romanian counts: 1 anunț, 5 anunțuri, 20 de anunțuri, 101 anunțuri, 120 de anunțuri. */
export function plural(count: number, one: string, many: string): string {
  if (count === 1) return `1 ${one}`
  const rest = count % 100
  const de = count !== 0 && (rest === 0 || rest >= 20)
  return `${count} ${de ? 'de ' : ''}${many}`
}

export const listingTypeLabel: Record<ListingType, string> = {
  rent: 'De închiriat',
  sale: 'De vânzare',
}

export const sourceLabel: Record<DataSource, string> = {
  document: 'Verificat prin document',
  owner: 'Declarat de proprietar',
  tenant: 'Confirmat de chiriaș',   
  community: 'Raportat de comunitate',
  estimate: 'Estimare',
}

export const sourceDescription: Record<DataSource, string> = {
  document: 'Am văzut un act: contract, factură sau extras cadastral.',
  owner: 'Proprietarul a declarat informația, fără document.',
  tenant: 'Un chiriaș verificat a confirmat informația.',
  community: 'Raportat de utilizatori; nu este confirmat.',
  estimate: 'Calculat de platformă din date comparabile.',
}

export const eventLabel: Record<HistoryEventKind, string> = {
  'listed-rent': 'Anunț de închiriere',
  'listed-sale': 'Anunț de vânzare',
  'rent-contract': 'Contract de închiriere',
  sale: 'Vânzare',
  renovation: 'Renovare',
}

export const relationLabel: Record<ReviewerRelation, string> = {
  tenant: 'Chiriaș',
  owner: 'Proprietar',
  buyer: 'Cumpărător',
  neighbor: 'Vecin',
}

export function roomsLabel(rooms: number): string {
  return rooms === 1 ? '1 cameră' : `${rooms} camere`
}

/** "str. Lev Tolstoi 24/1, ap. 47" */
export function unitAddress(buildingAddress: string, apartment: string): string {
  return `${buildingAddress}, ap. ${apartment}`
}
