export interface TourRow {
  label: string
  detail?: string
  value: string
}

export interface TourPanel {
  title: string
  /** The values run from 0 to 100, so each row also gets a tick meter. */
  scored?: boolean
  rows: readonly TourRow[]
}

export interface TourStep {
  value: string
  label: string
  caption: string
  panels: readonly TourPanel[]
}

export const TOUR_DISCLAIMER = 'Example workspace. Names and numbers are for illustration.'

export const TOUR_STEPS: readonly TourStep[] = [
  {
    value: 'overview',
    label: 'Overview',
    caption: 'Where you stand',
    panels: [
      {
        title: 'How AI engines see your brand',
        scored: true,
        rows: [
          { label: 'AI visibility', value: '64%' },
          { label: 'Share of voice', value: '37%' },
          { label: 'Citation share', value: '22%' },
          { label: 'Sentiment', value: '68' },
          { label: 'AI readiness', value: '74' },
        ],
      },
      {
        title: 'GEO pillars',
        scored: true,
        rows: [
          { label: 'Content', value: '72' },
          { label: 'Schema', value: '58' },
          { label: 'E-E-A-T', value: '66' },
          { label: 'Technical', value: '81' },
          { label: 'Entity', value: '44' },
        ],
      },
      {
        title: 'Leaderboard',
        scored: true,
        rows: [
          { label: 'Your brand', detail: '+6', value: '64%' },
          { label: 'Rival A', detail: '−2', value: '52%' },
          { label: 'Rival B', detail: '+1', value: '41%' },
          { label: 'Rival C', detail: '−3', value: '33%' },
          { label: 'Rival D', detail: '+2', value: '20%' },
        ],
      },
      {
        title: 'Site errors · 250 pages crawled',
        rows: [
          { label: 'Critical', value: '3' },
          { label: 'Warnings', value: '12' },
          { label: 'Notices', value: '18' },
        ],
      },
    ],
  },
  {
    value: 'signals',
    label: 'Signals',
    caption: 'What AI says',
    panels: [
      {
        title: 'Prompts',
        scored: true,
        rows: [
          {
            label: 'Your brand vs Rival A for small teams',
            detail: 'Positive · 6 mentions',
            value: '75%',
          },
          {
            label: 'Is Your brand worth it for remote teams?',
            detail: 'Positive · 5 mentions',
            value: '63%',
          },
          {
            label: 'Best project management tool for agencies',
            detail: 'Neutral · 3 mentions',
            value: '38%',
          },
          {
            label: 'Which project tool has the best client portal?',
            detail: 'Neutral · 0 mentions',
            value: '0%',
          },
        ],
      },
    ],
  },
  {
    value: 'actions',
    label: 'Actions',
    caption: 'What to fix next',
    panels: [
      {
        title: 'Today, ranked by impact',
        rows: [
          {
            label: 'Put the most important information near the top',
            detail: 'Content · 20m',
            value: 'Medium',
          },
          {
            label: 'Some pages show a "page not found" error',
            detail: 'On-site · 30m',
            value: 'High',
          },
          {
            label: 'Win the AI query: "Best project management tool for agencies?"',
            detail: 'Off-page',
            value: 'High',
          },
          {
            label: 'Which project tool do you use for client work?',
            detail: 'Reddit reply · you decide',
            value: 'New',
          },
        ],
      },
    ],
  },
  {
    value: 'plan',
    label: 'Plan',
    caption: 'When it goes live',
    panels: [
      {
        title: '30-60-90 day roadmap',
        rows: [
          {
            label: '3 pages without an <h1> heading',
            detail: 'Technical · client dev',
            value: 'In 9 days',
          },
          {
            label: 'Pages return a 4xx error',
            detail: 'Technical · client dev',
            value: 'Ready to share',
          },
          {
            label: 'Images are missing alt text',
            detail: 'Content · client content',
            value: 'Ready to share',
          },
          {
            label: 'Meta descriptions are too short',
            detail: 'Content · client content',
            value: 'Ready to share',
          },
        ],
      },
      {
        title: 'Forecast lags',
        rows: [
          { label: 'Tech and schema', value: '9d' },
          { label: 'Content approval', value: '3d' },
          { label: 'Off-page placement', value: '8d' },
          { label: 'AI pickup', value: '2–3 wks' },
        ],
      },
    ],
  },
  {
    value: 'citations',
    label: 'Citations',
    caption: 'Who AI trusts',
    panels: [
      {
        title: 'Citation changes',
        rows: [
          { label: 'industry-review.com', detail: '+3.1 pts', value: '6.2%' },
          { label: 'analyst-blog.net', detail: 'New', value: '4.1%' },
          { label: 'techdirectory.io', detail: '+1.4 pts', value: '3.5%' },
          { label: 'community-forum.org', detail: 'New', value: '2.0%' },
        ],
      },
      {
        title: 'What kind of sites AI cites',
        rows: [
          { label: 'Competitors', value: '42' },
          { label: 'Your brand', value: '36' },
          { label: 'News / media', value: '25' },
          { label: 'Blogs', value: '22' },
          { label: 'Forums & Q&A', value: '14' },
        ],
      },
    ],
  },
]
