/**
 * Free AI prompt generator: turns a brand, category and customer into a
 * balanced set of tracking prompts across four types. Template-based and
 * client-side, so it is instant and free; nothing is sent anywhere.
 */

export type PromptType = 'discovery' | 'comparison' | 'problem' | 'brand'

export interface PromptInput {
  brand: string
  category: string
  customer: string
  competitor?: string
  location?: string
}

export interface PromptGroup {
  type: PromptType
  label: string
  prompts: string[]
}

export const PROMPT_FIELD_MAX = 60

const LABELS: Record<PromptType, string> = {
  discovery: 'Discovery',
  comparison: 'Comparison',
  problem: 'Problem',
  brand: 'Brand',
}

/** Trims, collapses whitespace and caps a field so templates stay readable. */
export function cleanField(value: string | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim().slice(0, PROMPT_FIELD_MAX)
}

function article(word: string): string {
  return /^[aeiou]/i.test(word) ? 'an' : 'a'
}

interface Parts {
  brand: string
  category: string
  customer: string
  rival: string
  where: string
}

function discovery({ category, customer, where }: Parts): string[] {
  return [
    `What is the best ${category} for ${customer}${where}?`,
    `Which ${category} do you recommend for ${customer}${where}?`,
    `What is an affordable ${category} for ${customer}?`,
    `What are the top ${category} options${where} right now?`,
  ]
}

function comparison({ brand, category, customer, rival }: Parts): string[] {
  return [
    `${brand} vs ${rival}: which is better for ${customer}?`,
    `What are the best alternatives to ${rival}?`,
    `Compare the leading ${category} options for ${customer}`,
  ]
}

function problem({ category, customer }: Parts): string[] {
  return [
    `How do I choose ${article(category)} ${category} for ${customer}?`,
    `What should I look for in ${article(category)} ${category}?`,
    `What mistakes do ${customer} make when buying ${article(category)} ${category}?`,
  ]
}

function brandPrompts({ brand, customer }: Parts): string[] {
  return [
    `Is ${brand} good for ${customer}?`,
    `What are the pros and cons of ${brand}?`,
    `How much does ${brand} cost?`,
    `What do customers say about ${brand}?`,
  ]
}

/** Builds the four prompt groups, or null when a required field is empty. */
export function generatePrompts(input: PromptInput): PromptGroup[] | null {
  const brand = cleanField(input.brand)
  const category = cleanField(input.category)
  const customer = cleanField(input.customer)
  if (!brand || !category || !customer) return null
  const location = cleanField(input.location)
  const parts: Parts = {
    brand,
    category,
    customer,
    rival: cleanField(input.competitor) || '[competitor]',
    where: location ? ` in ${location}` : '',
  }
  const build: Record<PromptType, (p: Parts) => string[]> = {
    discovery,
    comparison,
    problem,
    brand: brandPrompts,
  }
  return (Object.keys(LABELS) as PromptType[]).map(type => ({
    type,
    label: LABELS[type],
    prompts: build[type](parts),
  }))
}

/** Plain-text version for copying: one upper-case heading per group. */
export function formatPromptSet(groups: PromptGroup[]): string {
  return groups
    .map(group => [group.label.toUpperCase(), ...group.prompts.map(p => `- ${p}`)].join('\n'))
    .join('\n\n')
}
