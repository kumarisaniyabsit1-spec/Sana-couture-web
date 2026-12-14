import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { categories, productImages, products } from './schema.ts';

const IMG_HERO = '/src/assets/images/hero_sana_couture_1797180051789.jpg';
const IMG_BRIDAL_IVORY = '/src/assets/images/bridal_ivory_lehenga_1797180053367.jpg';
const IMG_BRIDAL_BURGUNDY = '/src/assets/images/bridal_burgundy_lehenga_1797180055236.jpg';
const IMG_PARTY_CHAMPAGNE = '/src/assets/images/party_champagne_gown_1797180054290.jpg';
const IMG_FORMAL_IVORY = '/src/assets/images/formal_ivory_burgundy_1797180054747.jpg';
const IMG_CASUAL_LAVENDER = '/src/assets/images/casual_lavender_kurta_1797180053196.jpg';

const SEED_CATEGORIES = [
  {
    name: 'Bridal',
    slug: 'bridal',
    description:
      'Heirloom bridal lehengas and hand-embellished ensembles crafted with antique zari, dabka, and freshwater pearls.',
    imageUrl: IMG_BRIDAL_IVORY,
  },
  {
    name: 'Party Wear',
    slug: 'party-wear',
    description:
      'Evening gowns, luminous satin silhouettes, and festive suits tailored for receptions and candlelit soirées.',
    imageUrl: IMG_PARTY_CHAMPAGNE,
  },
  {
    name: 'Formal',
    slug: 'formal',
    description:
      'Architectural straight-cut suits and refined raw-silk sets balanced for studio days and formal dinners.',
    imageUrl: IMG_FORMAL_IVORY,
  },
  {
    name: 'Casual',
    slug: 'casual',
    description:
      'Breathable hand-block printed cotton co-ords and everyday kurta ensembles in soothing ivory and lavender tones.',
    imageUrl: IMG_CASUAL_LAVENDER,
  },
];

interface SeedProductInput {
  sku: string;
  categorySlug: string;
  name: string;
  description: string;
  fabric: string;
  colorName: string;
  colorHex: string;
  sizes: string[];
  price: string;
  imageUrl: string;
  gallery: { imageUrl: string; caption: string }[];
  stockQty: number;
  isFeatured: boolean;
}

const SEED_PRODUCTS: SeedProductInput[] = [
  {
    sku: 'SC001',
    categorySlug: 'bridal',
    name: 'Ivory Pearl Bridal Lehenga',
    description:
      'Hand-loomed ivory tissue lehenga adorned with miniature freshwater pearls, champagne gota patti, and a scalloped sheer organza dupatta.',
    fabric: 'Pure Silk Organza',
    colorName: 'Warm Ivory & Pearl',
    colorHex: '#EFE9DF',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '85000.00',
    imageUrl: IMG_BRIDAL_IVORY,
    gallery: [
      { imageUrl: IMG_BRIDAL_IVORY, caption: 'Full bridal drape' },
      { imageUrl: IMG_HERO, caption: 'Atelier runway lineup' },
      { imageUrl: IMG_BRIDAL_BURGUNDY, caption: 'Companion jewel tone' },
    ],
    stockQty: 6,
    isFeatured: true,
  },
  {
    sku: 'SC002',
    categorySlug: 'bridal',
    name: 'Burgundy Embroidered Lehenga',
    description:
      'Regal deep burgundy silk velvet bridal lehenga finished with antique gold zardozi medallions and a bordered net veil.',
    fabric: 'Silk Velvet & Zari',
    colorName: 'Deep Burgundy',
    colorHex: '#6B233F',
    sizes: ['XS', 'S', 'M', 'L'],
    price: '72000.00',
    imageUrl: IMG_BRIDAL_BURGUNDY,
    gallery: [
      { imageUrl: IMG_BRIDAL_BURGUNDY, caption: 'Front velvet silhouette' },
      { imageUrl: IMG_BRIDAL_IVORY, caption: 'Ivory companion edit' },
      { imageUrl: IMG_HERO, caption: 'Studio ensemble' },
    ],
    stockQty: 5,
    isFeatured: true,
  },
  {
    sku: 'SC003',
    categorySlug: 'bridal',
    name: 'Rose Gold Zari Bridal Set',
    description:
      'Three-piece couture bridal ensemble featuring hand-worked rose gold tilla motifs on raw silk with dramatic panelled flare.',
    fabric: 'Katan Raw Silk',
    colorName: 'Champagne Rose Gold',
    colorHex: '#C79F7D',
    sizes: ['S', 'M', 'L', 'XL'],
    price: '95000.00',
    imageUrl: IMG_BRIDAL_IVORY,
    gallery: [
      { imageUrl: IMG_BRIDAL_IVORY, caption: 'Zari panelled skirt' },
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Champagne sheen detail' },
    ],
    stockQty: 4,
    isFeatured: false,
  },
  {
    sku: 'SC004',
    categorySlug: 'bridal',
    name: 'Lavender Wedding Lehenga',
    description:
      'Soft pastel lavender organza lehenga illuminated with silver resham florals and delicate crystal edging for nikah and walima.',
    fabric: 'French Organza',
    colorName: 'Soft Lavender',
    colorHex: '#D8C6E8',
    sizes: ['XS', 'S', 'M', 'L'],
    price: '68000.00',
    imageUrl: IMG_CASUAL_LAVENDER,
    gallery: [
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Lavender tone study' },
      { imageUrl: IMG_HERO, caption: 'Studio collection lineup' },
    ],
    stockQty: 7,
    isFeatured: true,
  },
  {
    sku: 'SC005',
    categorySlug: 'party-wear',
    name: 'Midnight Sequin Dress',
    description:
      'Evening column silhouette with tonal hand-sewn micro sequins, contoured waist draping, and fluid movement.',
    fabric: 'Silk Crepe & Sequin',
    colorName: 'Midnight Plum',
    colorHex: '#3A2334',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '14500.00',
    imageUrl: IMG_PARTY_CHAMPAGNE,
    gallery: [
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Evening drape' },
      { imageUrl: IMG_BRIDAL_BURGUNDY, caption: 'Deep jewel tone contrast' },
    ],
    stockQty: 12,
    isFeatured: true,
  },
  {
    sku: 'SC006',
    categorySlug: 'party-wear',
    name: 'Champagne Satin Gown',
    description:
      'Luminous champagne liquid-satin evening gown with sculpted bodice beadwork and cascading side waterfall drape.',
    fabric: 'Lustre Satin Silk',
    colorName: 'Muted Champagne',
    colorHex: '#D9C3A3',
    sizes: ['XS', 'S', 'M', 'L'],
    price: '18000.00',
    imageUrl: IMG_PARTY_CHAMPAGNE,
    gallery: [
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Front draped silhouette' },
      { imageUrl: IMG_HERO, caption: 'Studio showcase' },
    ],
    stockQty: 9,
    isFeatured: true,
  },
  {
    sku: 'SC007',
    categorySlug: 'party-wear',
    name: 'Burgundy Party Frock',
    description:
      'Flared anarkali-inspired burgundy festive frock detailed with subtle antique gold neckline embroidery and organza wrap.',
    fabric: 'Chanderi Silk',
    colorName: 'Royal Burgundy',
    colorHex: '#6B233F',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '9500.00',
    imageUrl: IMG_BRIDAL_BURGUNDY,
    gallery: [
      { imageUrl: IMG_BRIDAL_BURGUNDY, caption: 'Festive flared profile' },
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Embroidered border detail' },
    ],
    stockQty: 15,
    isFeatured: false,
  },
  {
    sku: 'SC008',
    categorySlug: 'party-wear',
    name: 'Lilac Embellished Suit',
    description:
      'Three-piece lilac ensemble featuring fine silver sequin floral trellises, tailored cigarette trousers, and scalloped dupatta.',
    fabric: 'Silk Chiffon',
    colorName: 'Soft Lilac',
    colorHex: '#CDB8E0',
    sizes: ['S', 'M', 'L', 'XL'],
    price: '12000.00',
    imageUrl: IMG_CASUAL_LAVENDER,
    gallery: [
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Lilac ensemble view' },
      { imageUrl: IMG_HERO, caption: 'Group editorial view' },
    ],
    stockQty: 11,
    isFeatured: false,
  },
  {
    sku: 'SC009',
    categorySlug: 'formal',
    name: 'Classic Black Formal Suit',
    description:
      'Tailored three-piece formal suit with tonal silk-thread neckline detailing and crisp straight-cut trousers.',
    fabric: 'Tencel & Raw Silk',
    colorName: 'Charcoal Obsidian',
    colorHex: '#29232B',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '8500.00',
    imageUrl: IMG_FORMAL_IVORY,
    gallery: [
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Tailored straight-cut silhouette' },
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Evening styling' },
    ],
    stockQty: 18,
    isFeatured: false,
  },
  {
    sku: 'SC010',
    categorySlug: 'formal',
    name: 'Navy Blue Straight-Cut Suit',
    description:
      'Clean architectural straight-cut formal kurta paired with tailored trousers and gossamer organza dupatta.',
    fabric: 'Cotton Silk',
    colorName: 'Deep Indigo Navy',
    colorHex: '#283655',
    sizes: ['XS', 'S', 'M', 'L'],
    price: '10000.00',
    imageUrl: IMG_FORMAL_IVORY,
    gallery: [
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Straight-cut drape' },
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Relaxed movement' },
    ],
    stockQty: 14,
    isFeatured: true,
  },
  {
    sku: 'SC011',
    categorySlug: 'formal',
    name: 'Ivory Minimal Formal Set',
    description:
      'Warm ivory raw-silk suit finished with delicate deep burgundy geometric hand-embroidery along cuffs, hem, and dupatta.',
    fabric: 'Pure Raw Silk',
    colorName: 'Ivory & Burgundy',
    colorHex: '#EAE2D6',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '13500.00',
    imageUrl: IMG_FORMAL_IVORY,
    gallery: [
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Front minimal silhouette' },
      { imageUrl: IMG_HERO, caption: 'Studio quartet' },
    ],
    stockQty: 10,
    isFeatured: true,
  },
  {
    sku: 'SC012',
    categorySlug: 'formal',
    name: 'Dusty Rose Office Suit',
    description:
      'Refined everyday formal set in muted rose-mauve with subtle pearl buttons and structured collar placket.',
    fabric: 'Imported Cotton Silk',
    colorName: 'Dusty Rose',
    colorHex: '#C89FA8',
    sizes: ['S', 'M', 'L', 'XL'],
    price: '7500.00',
    imageUrl: IMG_FORMAL_IVORY,
    gallery: [
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Structured office cut' },
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Soft daytime drape' },
    ],
    stockQty: 20,
    isFeatured: false,
  },
  {
    sku: 'SC013',
    categorySlug: 'casual',
    name: 'Everyday Cotton Co-Ord',
    description:
      'Airy two-piece breathable cotton co-ord featuring relaxed wide-leg trousers and notched neckline kurta.',
    fabric: 'Imported Combed Cotton',
    colorName: 'Oatmeal Ivory',
    colorHex: '#E5DDD0',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '4500.00',
    imageUrl: IMG_CASUAL_LAVENDER,
    gallery: [
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Relaxed two-piece fit' },
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Minimalist finish' },
    ],
    stockQty: 25,
    isFeatured: true,
  },
  {
    sku: 'SC014',
    categorySlug: 'casual',
    name: 'Lavender Printed Kurta Set',
    description:
      'Artisanal botanical hand-block printed cotton kurta and striped wide-leg trouser set in signature soft lavender.',
    fabric: 'Block-Printed Cotton',
    colorName: 'Soft Lavender',
    colorHex: '#D6C4E6',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '5800.00',
    imageUrl: IMG_CASUAL_LAVENDER,
    gallery: [
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Hand-block botanical print' },
      { imageUrl: IMG_HERO, caption: 'Studio lineup' },
    ],
    stockQty: 22,
    isFeatured: true,
  },
  {
    sku: 'SC015',
    categorySlug: 'casual',
    name: 'Classic White Casual Outfit',
    description:
      'Crisp ivory-white cotton ensemble accented with fine pintucks, lace trim, and effortless all-day drape.',
    fabric: 'Swiss Lawn Cotton',
    colorName: 'Crisp Ivory White',
    colorHex: '#F7F5F0',
    sizes: ['XS', 'S', 'M', 'L'],
    price: '6500.00',
    imageUrl: IMG_FORMAL_IVORY,
    gallery: [
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Clean daytime silhouette' },
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Soft everyday pairing' },
    ],
    stockQty: 18,
    isFeatured: false,
  },
  {
    sku: 'SC016',
    categorySlug: 'bridal',
    name: 'Champagne Gharara Bridal Ensemble',
    description:
      'Regal champagne tissue farshi gharara paired with hand-worked pearl kora dabka and trailing scalloped veil.',
    fabric: 'Pure Silk Tissue',
    colorName: 'Antique Champagne',
    colorHex: '#DFC7A7',
    sizes: ['XS', 'S', 'M', 'L'],
    price: '115000.00',
    imageUrl: IMG_BRIDAL_IVORY,
    gallery: [
      { imageUrl: IMG_BRIDAL_IVORY, caption: 'Farshi gharara drape' },
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Metallic tissue detail' },
    ],
    stockQty: 3,
    isFeatured: true,
  },
  {
    sku: 'SC017',
    categorySlug: 'bridal',
    name: 'Plum Velvet Nikah Gown',
    description:
      'Sculpted deep plum-burgundy silk velvet gown accented with antique gold tilla borders and delicate pearl tassels.',
    fabric: 'Micro Silk Velvet',
    colorName: 'Royal Plum Burgundy',
    colorHex: '#591D34',
    sizes: ['S', 'M', 'L', 'XL'],
    price: '78500.00',
    imageUrl: IMG_BRIDAL_BURGUNDY,
    gallery: [
      { imageUrl: IMG_BRIDAL_BURGUNDY, caption: 'Velvet bridal silhouette' },
      { imageUrl: IMG_HERO, caption: 'Studio ensemble' },
    ],
    stockQty: 5,
    isFeatured: false,
  },
  {
    sku: 'SC018',
    categorySlug: 'party-wear',
    name: 'Blush Organza Anarkali',
    description:
      'Floor-grazing 16-panel flared organza anarkali finished with delicate rose-gold sitara motifs and raw silk trousers.',
    fabric: 'Pure Silk Organza',
    colorName: 'Blush Rose Ivory',
    colorHex: '#E5C6C9',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '16500.00',
    imageUrl: IMG_BRIDAL_IVORY,
    gallery: [
      { imageUrl: IMG_BRIDAL_IVORY, caption: 'Flared anarkali panel' },
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Evening radiance' },
    ],
    stockQty: 10,
    isFeatured: false,
  },
  {
    sku: 'SC019',
    categorySlug: 'party-wear',
    name: 'Amethyst Silk Festive Kaftan',
    description:
      'Draped soft lavender and amethyst crepe-silk kaftan edged with hand-beaded crystal trim for effortless evening glamour.',
    fabric: 'Lustre Crepe Silk',
    colorName: 'Soft Amethyst',
    colorHex: '#B69CD2',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '13000.00',
    imageUrl: IMG_CASUAL_LAVENDER,
    gallery: [
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Draped festive kaftan' },
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Evening styling' },
    ],
    stockQty: 14,
    isFeatured: false,
  },
  {
    sku: 'SC020',
    categorySlug: 'party-wear',
    name: 'Ivory Pearl Reception Saree',
    description:
      'Pre-pleated liquid satin ivory saree featuring a hand-embellished pearl blouse and scalloped champagne border.',
    fabric: 'Liquid Satin Silk',
    colorName: 'Pearl Ivory',
    colorHex: '#F3EDE2',
    sizes: ['XS', 'S', 'M', 'L'],
    price: '19500.00',
    imageUrl: IMG_PARTY_CHAMPAGNE,
    gallery: [
      { imageUrl: IMG_PARTY_CHAMPAGNE, caption: 'Fluid reception drape' },
      { imageUrl: IMG_BRIDAL_IVORY, caption: 'Pearl trim close-up' },
    ],
    stockQty: 8,
    isFeatured: true,
  },
  {
    sku: 'SC021',
    categorySlug: 'formal',
    name: 'Sage Silk Tunic & Culottes',
    description:
      'Tailored ivory-sage raw silk tunic paired with architectural wide-leg culottes and minimalist thread-work cuffs.',
    fabric: 'Katan Silk Blend',
    colorName: 'Muted Sage Ivory',
    colorHex: '#D9DFD5',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '9200.00',
    imageUrl: IMG_FORMAL_IVORY,
    gallery: [
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Tailored tunic silhouette' },
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Relaxed studio drape' },
    ],
    stockQty: 16,
    isFeatured: false,
  },
  {
    sku: 'SC022',
    categorySlug: 'formal',
    name: 'Burgundy Tissue Tailored Set',
    description:
      'Structured deep burgundy silk-tissue shirt paired with tapered cigarette trousers and a gossamer gold-edged dupatta.',
    fabric: 'Silk Tissue & Crepe',
    colorName: 'Deep Burgundy',
    colorHex: '#6B233F',
    sizes: ['S', 'M', 'L', 'XL'],
    price: '11500.00',
    imageUrl: IMG_BRIDAL_BURGUNDY,
    gallery: [
      { imageUrl: IMG_BRIDAL_BURGUNDY, caption: 'Tailored burgundy tone' },
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Straight-cut tailoring' },
    ],
    stockQty: 12,
    isFeatured: false,
  },
  {
    sku: 'SC023',
    categorySlug: 'casual',
    name: 'Ivory Chikankari Breeze Kurta',
    description:
      'Featherlight breathable ivory cotton kurta enriched with tonal schiffli chikankari embroidery for warm afternoons.',
    fabric: 'Chikankari Lawn Cotton',
    colorName: 'Soft Cream Ivory',
    colorHex: '#F5F0E6',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '3800.00',
    imageUrl: IMG_FORMAL_IVORY,
    gallery: [
      { imageUrl: IMG_FORMAL_IVORY, caption: 'Breezy chikankari texture' },
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Everyday pairing' },
    ],
    stockQty: 28,
    isFeatured: false,
  },
  {
    sku: 'SC024',
    categorySlug: 'casual',
    name: 'Pastel Lilac Linen Co-Ord',
    description:
      'Two-piece washed lilac linen-cotton co-ord featuring mother-of-pearl buttons and relaxed wide-leg trousers.',
    fabric: 'Washed Linen Cotton',
    colorName: 'Pastel Lilac',
    colorHex: '#DFD2EB',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    price: '5200.00',
    imageUrl: IMG_CASUAL_LAVENDER,
    gallery: [
      { imageUrl: IMG_CASUAL_LAVENDER, caption: 'Lilac linen weave' },
      { imageUrl: IMG_HERO, caption: 'Studio edit' },
    ],
    stockQty: 24,
    isFeatured: false,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureCatalogSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingCatCount = await db.select({ value: count() }).from(categories);
  if ((existingCatCount[0]?.value ?? 0) > 0) {
    const existingProdCount = await db.select({ value: count() }).from(products);
    if ((existingProdCount[0]?.value ?? 0) >= 24) {
      return;
    }
  }

  const slugToId = new Map<string, number>();

  for (const cat of SEED_CATEGORIES) {
    const existing = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, cat.slug))
      .limit(1);

    if (existing.length > 0) {
      slugToId.set(cat.slug, existing[0].id);
    } else {
      const inserted = await db.insert(categories).values(cat).returning();
      slugToId.set(cat.slug, inserted[0].id);
    }
  }

  for (const item of SEED_PRODUCTS) {
    const existingProd = await db
      .select()
      .from(products)
      .where(eq(products.sku, item.sku))
      .limit(1);

    if (existingProd.length > 0) {
      continue;
    }

    const categoryId = slugToId.get(item.categorySlug);
    if (!categoryId) continue;

    const insertedProd = await db
      .insert(products)
      .values({
        sku: item.sku,
        categoryId,
        name: item.name,
        description: item.description,
        fabric: item.fabric,
        colorName: item.colorName,
        colorHex: item.colorHex,
        sizes: item.sizes,
        price: item.price,
        imageUrl: item.imageUrl,
        stockQty: item.stockQty,
        isActive: true,
        isFeatured: item.isFeatured,
      })
      .returning();

    const prodId = insertedProd[0].id;
    if (item.gallery.length > 0) {
      await db.insert(productImages).values(
        item.gallery.map((img, idx) => ({
          productId: prodId,
          imageUrl: img.imageUrl,
          caption: img.caption,
          sortOrder: idx,
        })),
      );
    }
  }
}
