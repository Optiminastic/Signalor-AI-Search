import { DEMO, FREE_SCORE } from './shared'
import type { FeaturePageContent } from './types'

const PATH = '/solutions/ecommerce'

const PRODUCT_SCHEMA = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Trail Runner 2 Shoe",
  "image": "https://store.example/images/trail-runner-2.jpg",
  "description": "Lightweight trail running shoe with a wide toe box and 6 mm drop.",
  "sku": "TR2-BLK-42",
  "brand": { "@type": "Brand", "name": "Example Running Co." },
  "offers": {
    "@type": "Offer",
    "url": "https://store.example/products/trail-runner-2",
    "priceCurrency": "USD",
    "price": "129.00",
    "availability": "https://schema.org/InStock"
  }
}
</script>`

export const ECOMMERCE: FeaturePageContent = {
  path: PATH,
  badge: 'For ecommerce and retail',
  seo: {
    title: 'AI Visibility for Ecommerce Brands',
    description:
      'Get your products recommended by AI. Track shopping prompts, see which brands win, and fix product pages on Shopify or WordPress.',
    keywords: [
      'AI visibility for ecommerce',
      'get products recommended by ChatGPT',
      'AI shopping answers',
    ],
  },
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Solutions', path: '/solutions/visibility' },
    { name: 'Ecommerce', path: PATH },
  ],
  hero: {
    headline: 'Get your products recommended by AI',
    sub: 'Shoppers ask AI what to buy. See which brands it names for your category, and fix what keeps yours off the list.',
    primary: FREE_SCORE,
    secondary: DEMO,
    board: [
      {
        title: 'Shopping prompts',
        rows: [
          {
            label: 'Best running shoes for flat feet',
            meta: 'ChatGPT',
            value: 'Recommended',
            tone: 'good',
          },
          {
            label: 'Durable school backpack under $50',
            meta: 'Perplexity',
            value: 'Mentioned',
            tone: 'neutral',
          },
          { label: 'Gift ideas for a home cook', meta: 'Gemini', value: 'Missing', tone: 'bad' },
          {
            label: 'Organic cotton bedsheets worth buying',
            meta: 'AI Overviews',
            value: 'Missing',
            tone: 'bad',
          },
        ],
      },
      {
        title: 'Fix next',
        rows: [
          { label: 'Add Product schema', meta: '18 pages', value: 'High', tone: 'bad' },
          { label: 'Show price and stock as text', meta: '7 pages', value: 'High', tone: 'bad' },
          { label: 'Answer sizing questions', meta: '5 pages', value: 'Medium', tone: 'warn' },
          { label: 'Earn a review listing', meta: '1 source', value: 'Medium', tone: 'warn' },
        ],
      },
    ],
  },
  blocks: [
    {
      kind: 'cards',
      id: 'ecom-features',
      eyebrow: 'What you get',
      title: 'Built around how people shop with AI',
      intro: 'Follow the questions that lead to a purchase.',
      cards: [
        {
          label: 'Prompts',
          title: 'Track shopping questions',
          body: 'Best-of, budget, gift and comparison prompts across the AI engines you care about.',
        },
        {
          label: 'Competitors',
          title: 'See who is named instead',
          body: 'Find the brands and stores that appear where you do not.',
        },
        {
          label: 'Sources',
          title: 'Know what AI trusts',
          body: 'Marketplaces, review sites, publishers and forums behind each answer.',
        },
        {
          label: 'Sentiment',
          title: 'Hear how you are described',
          body: 'Spot complaints about quality, delivery or price that follow your brand.',
        },
        {
          label: 'Product pages',
          title: 'Fix machine readability',
          body: 'Check schema, product facts and AI crawler access.',
        },
        {
          label: 'Outcomes',
          title: 'Watch AI traffic',
          body: 'Connect Google Analytics to see visits from AI tools.',
        },
      ],
    },
    {
      kind: 'steps',
      id: 'ecom-how',
      eyebrow: 'How it works',
      title: 'From shelf to shortlist',
      heading: 'Three steps',
      steps: [
        {
          title: 'Connect your store',
          body: 'Add the Shopify app or the WordPress plugin, or just enter your URL.',
        },
        {
          title: 'Track buyer questions',
          body: 'Choose the prompts that match your best-selling categories.',
        },
        { title: 'Apply fixes', body: 'Approve schema, meta and content changes, then re-check.' },
      ],
    },
    {
      kind: 'prose',
      id: 'ecom-answers',
      eyebrow: 'The basics',
      title: 'How AI shopping answers work',
      paragraphs: [
        'Shoppers now ask AI tools what to buy: the best option for a need, a gift for someone, or a comparison of two products. The answers draw on product pages, reviews, articles and forums, and they may name brands, products and stores.',
        'For a store, that means two jobs. Make your product facts easy to read and consistent, and make sure the places AI trusts, such as review sites and forums, describe you accurately.',
      ],
    },
    {
      kind: 'table',
      id: 'ecom-prompts',
      eyebrow: 'Prompts to track',
      title: 'Shopping prompts worth tracking',
      intro: 'Cover the questions that come before a purchase.',
      head: ['Type', 'Example', 'Why it matters'],
      rows: [
        [
          'Best-of',
          'Best running shoes for flat feet',
          'Shoppers who have not chosen a brand yet.',
        ],
        ['Budget', 'Durable school backpack under $50', 'Price-led questions where value counts.'],
        [
          'Gift',
          'Gift ideas for a home cook',
          'Occasion questions that often name several brands.',
        ],
        [
          'Comparison',
          'Brand A vs Brand B for hiking',
          'Questions that weigh you against a competitor.',
        ],
        [
          'Trust',
          'Is [store] reliable for delivery and returns?',
          'Questions about your store, not only your products.',
        ],
      ],
    },
    {
      kind: 'table',
      id: 'ecom-facts',
      eyebrow: 'Product pages',
      title: 'What every product page should state',
      intro: 'AI and shoppers need the same basic facts, in visible text.',
      head: ['Fact', 'Why it matters'],
      rows: [
        ['Name and brand', 'Lets AI match the page to the right product.'],
        ['Price and currency', 'One of the first things shoppers ask about.'],
        ['Availability', 'Avoids sending shoppers to an item that is gone.'],
        [
          'Size, material and specifications',
          'Answers the detail questions that decide a purchase.',
        ],
        ['Real ratings and reviews', 'Show only genuine reviews that visitors can read.'],
        ['Delivery and returns', 'Builds trust and answers common questions.'],
      ],
    },
    {
      kind: 'copy',
      id: 'ecom-schema',
      eyebrow: 'Template',
      title: 'Example Product schema',
      intro:
        'This structured data tells search engines and AI tools a product’s name, price and availability. Replace every value with your own and keep it identical to what the page shows.',
      text: PRODUCT_SCHEMA,
      note: 'Add rating markup only if real reviews are visible on the page. Test the page with our schema validator before you publish.',
    },
    {
      kind: 'cards',
      id: 'ecom-mistakes',
      eyebrow: 'Watch out',
      title: 'Common product page problems',
      intro: 'Check these on your best-selling pages first.',
      cards: [
        {
          label: 'Mistake',
          title: 'Price only in an image',
          body: 'Text that AI cannot read is easy to miss.',
        },
        {
          label: 'Mistake',
          title: 'Out-of-date stock or price',
          body: 'Markup that disagrees with the page causes confusion.',
        },
        {
          label: 'Mistake',
          title: 'Thin descriptions',
          body: 'A single line leaves the detail questions unanswered.',
        },
        {
          label: 'Mistake',
          title: 'Schema that does not match',
          body: 'Structured data should describe what visitors can see.',
        },
      ],
    },
  ],
  faq: [
    {
      question: 'How do I get my products recommended by AI?',
      answer:
        'Make product facts easy to read and consistent, add Product schema, keep price and stock accurate, and earn reviews and mentions on sites AI already cites. No method guarantees a recommendation.',
    },
    {
      question: 'Which questions should an online store track?',
      answer:
        'Track best-in-category, comparison, gift, budget and problem-led questions, along with questions about your brand, delivery and returns.',
    },
    {
      question: 'Does signalor.ai work with Shopify?',
      answer:
        'Yes. Connect the signalor.ai Shopify app to audit your store and publish approved schema, meta and content fixes.',
    },
    {
      question: 'Does it work with WooCommerce or WordPress?',
      answer:
        'Yes. The signalor.ai WordPress plugin publishes approved schema, meta and content fixes from your WordPress site.',
    },
    {
      question: 'Does signalor.ai track individual products?',
      answer:
        'It tracks the shopping prompts you choose and which brands and stores AI names in the answers. Pick prompts that match your best-selling products and categories.',
    },
    {
      question: 'Should I mark up reviews with schema?',
      answer:
        'Only if the reviews are real and visitors can see them on the page. Never add review or rating markup for content that is not shown.',
    },
  ],
  explore: [
    {
      href: '/integration/shopify',
      title: 'Shopify integration',
      description: 'Audit your store and publish approved fixes.',
    },
    {
      href: '/integration/wordpress',
      title: 'WordPress plugin',
      description: 'Schema and content fixes from WordPress.',
    },
    {
      href: '/tools/schema-validator',
      title: 'Schema validator',
      description: 'Check your product markup. Free, no sign-up.',
    },
  ],
}
