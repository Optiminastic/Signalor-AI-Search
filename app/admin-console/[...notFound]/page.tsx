import { notFound } from 'next/navigation'

// Unknown console URLs get the console's own 404, never the customer site's page
// (whose layout loads the site's trackers).
export default function UnknownConsolePage(): never {
  notFound()
}
