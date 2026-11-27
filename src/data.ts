// Amer Shoes — real catalog from amer-shoes.com (live, 2026-11-28).
// Prices in EGP. Photos: 5 products have REAL photos downloaded from the
// live store; the other 5 have no photo on the live store at all, so they
// use clearly-marked placeholder tiles (see `photo: null`).

export type CollectionId = 'shoes' | 'bags'

export interface Product {
  id: string
  name: string
  collection: CollectionId
  price: number
  compareAt: number
  images: string[] // remote photo URLs from amer-shoes.com (client's own photos); empty = placeholder tile
  realPhoto: boolean
  sizes?: string[]
  colors?: { name: string; hex: string }[]
  offerTwoPiece?: { price: number; compareAt: number }
  description: string
  badge?: string
}

export const SIZES = ['37', '38', '39', '40', '41', '42', '43']

export const COLORS_M = [
  { name: 'أسود', hex: '#1a1a1a' },
  { name: 'هافان', hex: '#8b5a2b' },
  { name: 'أبيض', hex: '#f5f5f0' },
  { name: 'بيج', hex: '#d9c7a7' },
  { name: 'كافيه', hex: '#6f4e37' },
  { name: 'جملي', hex: '#c19a5b' },
  { name: 'زيتي', hex: '#556b2f' },
  { name: 'رمادي', hex: '#8a8a8a' },
]

export const PRODUCTS: Product[] = [
  {
    id: 'turkish',
    name: 'موديل تركى',
    collection: 'shoes',
    price: 750,
    compareAt: 900,
    images: ['https://amer-shoes.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-22-at-3.54.14-AM.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-22-at-3.54.16-AM-2.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-22-at-3.54.16-AM.jpeg'],
    realPhoto: true,
    sizes: SIZES,
    description: 'جلد مستورد • خياطة هاند ميد • فرش طبي • نعل سيليكون طبي. شيك من برّه، والراحة مستخبية جوّه.',
    badge: 'الأكثر مبيعاً',
  },
  {
    id: 'medical-m',
    name: 'حذاء طبي مستورد M',
    collection: 'shoes',
    price: 720,
    compareAt: 900,
    images: ['https://amer-shoes.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-02-at-5.33.43-PM-1.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-29-at-01.36.49.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-02-at-5.33.43-PM.jpeg'],
    realPhoto: true,
    sizes: SIZES,
    colors: COLORS_M,
    offerTwoPiece: { price: 1440, compareAt: 1800 },
    description: 'حذاء نسائي مستورد بتصميم عملي أنيق، خياطة هاند ميد ونعل سيليكون مطاطي لراحة وثبات طوال اليوم.',
    badge: 'الأكثر مبيعاً',
  },
  {
    id: 'syrian-lace',
    name: 'موديل سوري رباط (W)',
    collection: 'shoes',
    price: 500,
    compareAt: 650,
    images: ['https://amer-shoes.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-04-at-11.45.55-PM.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/04/333.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/04/233.jpeg'],
    realPhoto: true,
    sizes: SIZES,
    description: 'حذاء طبي بخامات مستوردة مع تصميم رباط يوفّر ثبات وتحكم عالي، مناسب للوقوف الطويل ومريح لمرضى السكري والشوكة العظمية.',
  },
  {
    id: 'leather-medical',
    name: 'حذاء طبي جلد طبيعي',
    collection: 'shoes',
    price: 800,
    compareAt: 1000,
    images: [],
    realPhoto: false,
    sizes: SIZES,
    description: 'حذاء طبي من الجلد الطبيعي، خياطة هاند ميد ونعل طبي مريح يدعم القدم طوال اليوم.',
  },
  {
    id: 'jeans',
    name: 'موديل جينز',
    collection: 'shoes',
    price: 600,
    compareAt: 750,
    images: [],
    realPhoto: false,
    sizes: SIZES,
    description: 'موديل جينز عملي بخامات مريحة ونعل طبي، مناسب للاستخدام اليومي.',
  },
  {
    id: 'syrian',
    name: 'موديل سوري',
    collection: 'shoes',
    price: 550,
    compareAt: 650,
    images: [],
    realPhoto: false,
    sizes: SIZES,
    description: 'موديل سوري كلاسيك بجلد طبيعي ونعل طبي مريح.',
  },
  {
    id: 'cross',
    name: 'شنطة كروس',
    collection: 'bags',
    price: 600,
    compareAt: 750,
    images: ['https://amer-shoes.com/wp-content/uploads/2026/06/WhatsApp-Image-2026-06-11-at-6.41.59-PM.jpeg'],
    realPhoto: true,
    description: 'شنطة كروس جلد طبيعي، عملية وأنيقة للاستخدام اليومي.',
    badge: 'الأكثر مبيعاً',
  },
  {
    id: 'tote',
    name: 'شنطة توتي جلد طبيعي',
    collection: 'bags',
    price: 900,
    compareAt: 1200,
    images: [],
    realPhoto: false,
    description: 'شنطة توتي جلد طبيعي واسعة وعملية، تشيل كل احتياجاتك اليومية.',
  },
  {
    id: 'handbag',
    name: 'شنطة يد جلد طبيعي',
    collection: 'bags',
    price: 650,
    compareAt: 800,
    images: [],
    realPhoto: false,
    description: 'شنطة يد جلد طبيعي أنيقة بتصميم كلاسيك يناسب كل المناسبات.',
  },
  {
    id: 'bow',
    name: 'فيونكة (G)',
    collection: 'shoes',
    price: 500,
    compareAt: 700,
    images: ['https://amer-shoes.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-04-at-11.45.28-PM-2.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-04-at-11.45.28-PM-1.jpeg', 'https://amer-shoes.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-04-at-11.45.28-PM-3.jpeg'],
    realPhoto: true,
    sizes: SIZES,
    description: 'حذاء طبي أنيق بتصميم فيونكة مميز، بخامات مستوردة مريحة، مناسب للوقوف الطويل ومرضى السكري والشوكة العظمية.',
  },
]

export const COLLECTIONS: { id: CollectionId; name: string; tagline: string }[] = [
  { id: 'shoes', name: 'أحذية طبية هاند ميد', tagline: 'راحة طبية وخياطة يدوية — مقاسات 37 إلى 43' },
  { id: 'bags', name: 'شنط حريمي', tagline: 'جلد طبيعي — تصاميم عملية وأنيقة' },
]

export const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'الشرقية', 'الدقهلية', 'الغربية', 'المنوفية',
  'القليوبية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس',
  'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان',
  'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء',
]

export const CONTACT = {
  phone: '01017177100',
  phoneDisplay: '01017177100',
  whatsapp: 'https://wa.me/201027710044',
  email: 'abdoamer324@gmail.com',
  address: 'منيا القمح، محافظة الشرقية',
}

export function formatEGP(n: number): string {
  return `${n.toLocaleString('en-US')} ج.م`
}

export interface CartItem {
  productId: string
  size?: string
  color?: string
  offer?: 'one' | 'two'
  qty: number
}

export function cartItemPrice(p: Product, item: CartItem): number {
  if (item.offer === 'two' && p.offerTwoPiece) return p.offerTwoPiece.price
  return p.price
}

export function cartItemCompareAt(p: Product, item: CartItem): number {
  if (item.offer === 'two' && p.offerTwoPiece) return p.offerTwoPiece.compareAt
  return p.compareAt
}

export function cartItemLabel(p: Product, item: CartItem): string {
  const parts: string[] = []
  if (item.offer === 'two') parts.push('قطعتين')
  if (item.size) parts.push(`مقاس ${item.size}`)
  if (item.color) parts.push(item.color)
  return parts.join(' • ')
}
