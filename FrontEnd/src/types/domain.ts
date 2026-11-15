/**
 * Domain model of the platform.
 *
 * The core idea: a Listing (the offer), a Unit (the apartment itself) and a
 * Building are three separate things. A unit keeps its history after a listing
 * is closed, and a building groups many units. Each type maps to a future
 * database table.
 */

export type ListingType = 'rent' | 'sale'
export type ListingStatus = 'active' | 'pending' | 'draft' | 'closed'
export type DistrictSlug = 'centru' | 'botanica' | 'buiucani' | 'riscani' | 'ciocana'

/** [longitude, latitude] */
export type Coordinates = [number, number]

/** Where a piece of information comes from. Drives the trust badge shown next to it. */
export type DataSource = 'document' | 'owner' | 'tenant' | 'community' | 'estimate'

export interface Area {
  slug: DistrictSlug
  name: string
  summary: string
  description: string
  center: Coordinates
  medianRent: number
  medianSalePerSqm: number
  scores: { transport: number; greenery: number; quiet: number; services: number }
  highlights: string[]
  image: string
}

export interface BuildingIssue {
  id: string
  title: string
  reportedAt: string
  status: 'open' | 'in-progress' | 'resolved'
  source: DataSource
  details: string
}

export interface Building {
  id: string
  slug: string
  name: string
  address: string
  district: DistrictSlug
  coordinates: Coordinates
  yearBuilt: number
  floors: number
  structure: string
  elevators: number
  heating: string
  parking: string
  manager: string
  image: string
  issues: BuildingIssue[]
}

export type HistoryEventKind =
  'listed-rent' | 'listed-sale' | 'rent-contract' | 'sale' | 'renovation'

export interface HistoryEvent {
  id: string
  /** ISO month, e.g. "2024-08" */
  date: string
  kind: HistoryEventKind
  /** EUR; monthly for rent events */
  price?: number
  note?: string
  source: DataSource
}

export interface OwnershipPeriod {
  from: string
  to?: string
  label: string
  source: DataSource
}

export interface Renovation {
  date: string
  cost: number
  works: string[]
  source: DataSource
  photos?: { before: string; after: string }
}

export interface Unit {
  id: string
  buildingId: string
  apartment: string
  rooms: number
  area: number
  floor: number
  history: HistoryEvent[]
  ownership: OwnershipPeriod[]
  renovations: Renovation[]
}

export interface RentConditions {
  deposit: number
  commission: number
  utilitiesEstimate: [number, number]
  availableFrom: string
  petsAllowed: boolean
}

export interface Listing {
  id: string
  slug: string
  unitId: string
  type: ListingType
  status: ListingStatus
  price: number
  previousPrice?: number
  publishedAt: string
  verified: boolean
  title: string
  description: string
  features: string[]
  images: string[]
  contactId: string
  rent?: RentConditions
  views: number
}

export type ReviewerRelation = 'tenant' | 'owner' | 'buyer' | 'neighbor'

export interface Review {
  id: string
  unitId?: string
  buildingId: string
  author: string
  relation: ReviewerRelation
  verified: boolean
  period: string
  /** 1–5 */
  rating: number
  ratings: {
    condition: number
    noise: number
    heating: number
    landlord?: number
    building: number
    area: number
  }
  text: string
  pros: string
  cons: string
  helpful: number
  reply?: string
  createdAt: string
}

export type AccountType = 'person' | 'agent'

export interface User {
  id: string
  name: string
  initials: string
  email: string
  phone: string
  type: AccountType
  isAdmin: boolean
  verified: boolean
  agency?: string
  responseTime: string
  memberSince: string
}

/** A listing joined with its unit, building and area, ready for display. */
export interface ListingView {
  listing: Listing
  unit: Unit
  building: Building
  area: Area
}

/* ---------- Account ---------- */

export interface SavedSearch {
  id: string
  userId: string
  name: string
  type: ListingType
  /** URL query string of the search page, e.g. "zona=centru&camere=2" */
  query: string
  alerts: boolean
  newResults: number
  createdAt: string
}

export type VisitStatus = 'requested' | 'confirmed' | 'cancelled' | 'done'

export interface Visit {
  id: string
  listingId: string
  visitorId: string
  date: string
  time: string
  status: VisitStatus
  note?: string
}

export interface Message {
  id: string
  senderId: string
  text: string
  sentAt: string
}

export interface Conversation {
  id: string
  listingId: string
  participantIds: [string, string]
  messages: Message[]
  unreadFor: string[]
}

export type OfferStatus = 'pending' | 'accepted' | 'declined'

export interface Offer {
  id: string
  listingId: string
  buyerId: string
  amount: number
  status: OfferStatus
  createdAt: string
}

export interface Notification {
  id: string
  userId: string
  text: string
  createdAt: string
  link: string
  read: boolean
}

export type ReportStatus = 'open' | 'resolved' | 'rejected'

/** A problem a user reported about a listing. Private between the user and the moderators. */
export interface Report {
  id: string
  userId: string
  listingId: string
  reason: string
  details: string
  createdAt: string
  status: ReportStatus
  /** The moderators' answer, once the report is handled. */
  answer?: string
}

/* ---------- Moderation ---------- */

export type ModerationKind = 'listing' | 'review' | 'report' | 'document'
export type ModerationStatus = 'waiting' | 'approved' | 'rejected'

export interface ModerationItem {
  id: string
  kind: ModerationKind
  title: string
  details: string
  submittedBy: string
  submittedAt: string
  link: string
  status: ModerationStatus
  priority: 'normal' | 'high'
}

export type DocumentKind = 'ownership' | 'identity' | 'power-of-attorney'
export type DocumentStatus = 'verified' | 'pending' | 'rejected'

/** A file sent privately to the moderators to prove a listing's claims. Never published. */
export interface VerificationDocument {
  id: string
  userId: string
  listingId: string
  kind: DocumentKind
  fileName: string
  uploadedAt: string
  status: DocumentStatus
  note?: string
}

/** One administrative action, kept so every decision can be traced later. */
export interface AuditEntry {
  id: string
  actorId: string
  /** ISO date and time */
  at: string
  action: string
  target: string
  link?: string
}

/** Activity on a listing for one day. */
export interface DailyStats {
  date: string
  views: number
  saves: number
  contacts: number
}
