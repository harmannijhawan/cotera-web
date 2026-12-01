import cotOak from '@/assets/cot-oak.jpg'
import cotIvory from '@/assets/cot-ivory.jpg'
import cotWalnut from '@/assets/cot-walnut.jpg'
import nursery from '@/assets/nursery.jpg'
import detail from '@/assets/brand-cot-detail.jpg'
import nest from '@/assets/hero-nest.jpg'

export type Finish = { id: string; name: string; swatch: string }

export type Product = {
  id: string
  name: string
  line: string
  category: 'cots' | 'convertible' | 'textiles'
  /** Demonstration price only, replace with real catalogue data before launch. */
  price: number
  tone: string
  images: string[]
  finishes: Finish[]
  summary: string
}

export const FINISHES: Record<string, Finish> = {
  oak: { id: 'oak', name: 'Natural Oak', swatch: '#D9B98E' },
  ivory: { id: 'ivory', name: 'Ivory', swatch: '#EFE9DD' },
  walnut: { id: 'walnut', name: 'Walnut', swatch: '#7A5A43' },
  sage: { id: 'sage', name: 'Sage', swatch: '#8FA48C' },
}

export const PRODUCTS: Product[] = [
  {
    id: 'nest-cot',
    name: 'The Nest Cot',
    line: 'Signature collection',
    category: 'cots',
    price: 1290,
    tone: '#E6D6C3',
    images: [cotOak, nursery, detail],
    finishes: [FINISHES.oak, FINISHES.ivory, FINISHES.walnut],
    summary:
      'Our signature silhouette. Slender rounded spindles and softly curved corners, shaped around the quiet comfort of a nest.',
  },
  {
    id: 'arc-cot',
    name: 'The Arc Cot',
    line: 'Convertible collection',
    category: 'convertible',
    price: 1460,
    tone: '#D9D6CF',
    images: [cotIvory, nursery, detail],
    finishes: [FINISHES.ivory, FINISHES.oak],
    summary:
      'A gently arched headboard and a calm, painted finish. Designed with the idea of growing alongside your family.',
  },
  {
    id: 'oval-cot',
    name: 'The Oval Cot',
    line: 'Heritage collection',
    category: 'cots',
    price: 1680,
    tone: '#F3E1DB',
    images: [cotWalnut, nest, detail],
    finishes: [FINISHES.walnut, FINISHES.oak],
    summary:
      'A continuous, embracing oval form in warm wood. A first home that feels held from every side.',
  },
  {
    id: 'knit-throw',
    name: 'Cot Knit Throw',
    line: 'Textiles',
    category: 'textiles',
    price: 140,
    tone: '#F9F6EE',
    images: [detail, nursery, cotOak],
    finishes: [FINISHES.ivory, FINISHES.sage],
    summary: 'A chunky, softly textured knit throw, made to drape over a Cotera rail.',
  },
]

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n)
