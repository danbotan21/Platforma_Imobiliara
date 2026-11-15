/**
 * Read functions over the demo data.
 *
 * Pages only read data through these functions, so when the backend exists
 * these are the only places that change (from array lookups to API calls).
 */
import type {
  Area,
  Building,
  DailyStats,
  DistrictSlug,
  Listing,
  ListingView,
  Review,
  Unit,
  User,
} from '@/types/domain'
import { areas } from './areas'
import { buildings } from './buildings'
import { listings } from './listings'
import { reviews } from './reviews'
import { units } from './units'
import { users } from './users'

export function getUser(id: string): User | undefined {
  return users.find((user) => user.id === id)
}

export function getArea(slug: string): Area | undefined {
  return areas.find((area) => area.slug === slug)
}

export function getBuilding(slugOrId: string): Building | undefined {
  return buildings.find((building) => building.slug === slugOrId || building.id === slugOrId)
}

export function getUnit(id: string): Unit | undefined {
  return units.find((unit) => unit.id === id)
}

function toView(listingId: string): ListingView | undefined {
  const listing = listings.find((item) => item.id === listingId)
  const unit = listing && getUnit(listing.unitId)
  const building = unit && getBuilding(unit.buildingId)
  const area = building && getArea(building.district)
  if (!listing || !unit || !building || !area) return undefined
  return { listing, unit, building, area }
}

function views(predicate: (view: ListingView) => boolean): ListingView[] {
  return listings
    .map((listing) => toView(listing.id))
    .filter((view): view is ListingView => view !== undefined && predicate(view))
}

export function getListingBySlug(slug: string): ListingView | undefined {
  const listing = listings.find((item) => item.slug === slug)
  return listing && toView(listing.id)
}

export function getListingById(id: string): ListingView | undefined {
  return toView(id)
}

/** Listings visible to the public: active ones, newest first. */
export function getActiveListings(): ListingView[] {
  return views((view) => view.listing.status === 'active').toSorted((a, b) =>
    b.listing.publishedAt.localeCompare(a.listing.publishedAt),
  )
}

export function getListingsForUser(userId: string): ListingView[] {
  return views((view) => view.listing.contactId === userId)
}

export function getActiveListingForUnit(unitId: string): ListingView | undefined {
  return views((view) => view.unit.id === unitId && view.listing.status === 'active')[0]
}

export function getUnitsInBuilding(buildingId: string): Unit[] {
  return units.filter((unit) => unit.buildingId === buildingId)
}

export function getActiveListingsInBuilding(buildingId: string): ListingView[] {
  return getActiveListings().filter((view) => view.building.id === buildingId)
}

export function getActiveListingsInArea(slug: DistrictSlug): ListingView[] {
  return getActiveListings().filter((view) => view.area.slug === slug)
}

export function getBuildingsInArea(slug: DistrictSlug): Building[] {
  return buildings.filter((building) => building.district === slug)
}

export function getSimilarListings(view: ListingView, limit = 3): ListingView[] {
  const score = (other: ListingView) =>
    Math.abs(other.unit.rooms - view.unit.rooms) * 2 + (other.area.slug === view.area.slug ? 0 : 1)
  return getActiveListings()
    .filter(
      (other) => other.listing.id !== view.listing.id && other.listing.type === view.listing.type,
    )
    .toSorted((a, b) => score(a) - score(b))
    .slice(0, limit)
}

export function getUnitReviews(unitId: string): Review[] {
  return reviews.filter((review) => review.unitId === unitId)
}

/** Reviews about the building as a whole, including those written for its units. */
export function getBuildingReviews(buildingId: string): Review[] {
  return reviews.filter((review) => review.buildingId === buildingId)
}

/** Backend: reviews will carry an author id; the demo matches the published "First L." name. */
export function getReviewsByUser(user: User): Review[] {
  const [first, last] = user.name.split(' ')
  return reviews.filter((review) => review.author === `${first} ${last?.[0]}.`)
}

export function averageRating(items: Review[]): number | undefined {
  if (items.length === 0) return undefined
  return items.reduce((sum, review) => sum + review.rating, 0) / items.length
}

export interface AddressMatch {
  building: Building
  units: Unit[]
}

/** Address search for the "check a home" page. Matches street, building name or district. */
export function searchAddresses(text: string): AddressMatch[] {
  const normalized = normalize(text)
  if (normalized.length < 2) return []
  const apartment = normalized.match(/ap\.?\s*(\d+)/)?.[1]
  const streetPart = normalized.replace(/,?\s*ap\.?\s*\d+/, '').trim()

  return buildings
    .filter((building) => {
      const haystack = normalize(
        `${building.address} ${building.name} ${getArea(building.district)?.name}`,
      )
      return streetPart.split(/\s+/).every((word) => haystack.includes(word))
    })
    .map((building) => {
      const buildingUnits = getUnitsInBuilding(building.id)
      return {
        building,
        units: apartment
          ? buildingUnits.filter((unit) => unit.apartment === apartment)
          : buildingUnits,
      }
    })
}

/** Lowercase, without diacritics and punctuation, so "Coșbuc" matches "cosbuc". */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('ro-RO')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\s./]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Daily activity of a listing for the last `days` days, ending today.
 * Backend: replace with real analytics. The demo numbers are derived from the listing id, so they
 * stay the same between reloads, and add up to roughly the listing's total views.
 */
export function getDailyStats(listing: Listing, days = 14): DailyStats[] {
  let seed = [...listing.id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) % 2147483647
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const perDay = Math.max(2, listing.views / 30)
  const today = new Date()
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (days - 1 - index))
    const dayViews = Math.round(perDay * (0.5 + random()))
    return {
      date: date.toISOString().slice(0, 10),
      views: dayViews,
      saves: Math.round(dayViews * 0.08 * random()),
      contacts: Math.round(dayViews * 0.04 * random()),
    }
  })
}
