from decimal import Decimal

from .extensions import db
from .models import Category, Product, ProductImage

IMG_HERO = "/src/assets/images/hero_sana_couture_1797180051789.jpg"
IMG_BRIDAL_IVORY = "/src/assets/images/bridal_ivory_lehenga_1797180053367.jpg"
IMG_BRIDAL_BURGUNDY = "/src/assets/images/bridal_burgundy_lehenga_1797180055236.jpg"
IMG_PARTY_CHAMPAGNE = "/src/assets/images/party_champagne_gown_1797180054290.jpg"
IMG_FORMAL_IVORY = "/src/assets/images/formal_ivory_burgundy_1797180054747.jpg"
IMG_CASUAL_LAVENDER = "/src/assets/images/casual_lavender_kurta_1797180053196.jpg"

SEED_CATEGORIES = [
    {
        "name": "Bridal",
        "slug": "bridal",
        "description": "Heirloom bridal lehengas and hand-embellished ensembles crafted with antique zari, dabka, and freshwater pearls.",
        "image_url": IMG_BRIDAL_IVORY,
    },
    {
        "name": "Party Wear",
        "slug": "party-wear",
        "description": "Evening gowns, luminous satin silhouettes, and festive suits tailored for receptions and candlelit soirees.",
        "image_url": IMG_PARTY_CHAMPAGNE,
    },
    {
        "name": "Formal",
        "slug": "formal",
        "description": "Architectural straight-cut suits and refined raw-silk sets balanced for studio days and formal dinners.",
        "image_url": IMG_FORMAL_IVORY,
    },
    {
        "name": "Casual",
        "slug": "casual",
        "description": "Breathable hand-block printed cotton co-ords and everyday kurta ensembles in soothing ivory and lavender tones.",
        "image_url": IMG_CASUAL_LAVENDER,
    },
]

SEED_PRODUCTS = [
    ("SC001", "bridal", "Ivory Pearl Bridal Lehenga", "Hand-loomed ivory tissue lehenga adorned with miniature freshwater pearls, champagne gota patti, and a scalloped sheer organza dupatta.", "Pure Silk Organza", "Warm Ivory & Pearl", "#EFE9DF", ["XS", "S", "M", "L", "XL"], "85000.00", IMG_BRIDAL_IVORY, 6, True),
    ("SC002", "bridal", "Burgundy Embroidered Lehenga", "Regal deep burgundy silk velvet bridal lehenga finished with antique gold zardozi medallions and a bordered net veil.", "Silk Velvet & Zari", "Deep Burgundy", "#6B233F", ["XS", "S", "M", "L"], "72000.00", IMG_BRIDAL_BURGUNDY, 5, True),
    ("SC003", "bridal", "Rose Gold Zari Bridal Set", "Three-piece couture bridal ensemble featuring hand-worked rose gold tilla motifs on raw silk with dramatic panelled flare.", "Katan Raw Silk", "Champagne Rose Gold", "#C79F7D", ["S", "M", "L", "XL"], "95000.00", IMG_BRIDAL_IVORY, 4, False),
    ("SC004", "bridal", "Lavender Wedding Lehenga", "Soft pastel lavender organza lehenga illuminated with silver resham florals and delicate crystal edging for nikah and walima.", "French Organza", "Soft Lavender", "#D8C6E8", ["XS", "S", "M", "L"], "68000.00", IMG_CASUAL_LAVENDER, 7, True),
    ("SC005", "party-wear", "Midnight Sequin Dress", "Evening column silhouette with tonal hand-sewn micro sequins, contoured waist draping, and fluid movement.", "Silk Crepe & Sequin", "Midnight Plum", "#3A2334", ["XS", "S", "M", "L", "XL"], "14500.00", IMG_PARTY_CHAMPAGNE, 12, True),
    ("SC006", "party-wear", "Champagne Satin Gown", "Luminous champagne liquid-satin evening gown with sculpted bodice beadwork and cascading side waterfall drape.", "Lustre Satin Silk", "Muted Champagne", "#D9C3A3", ["XS", "S", "M", "L"], "18000.00", IMG_PARTY_CHAMPAGNE, 9, True),
    ("SC007", "party-wear", "Burgundy Party Frock", "Flared anarkali-inspired burgundy festive frock detailed with subtle antique gold neckline embroidery and organza wrap.", "Chanderi Silk", "Royal Burgundy", "#6B233F", ["XS", "S", "M", "L", "XL"], "9500.00", IMG_BRIDAL_BURGUNDY, 15, False),
    ("SC008", "party-wear", "Lilac Embellished Suit", "Three-piece lilac ensemble featuring fine silver sequin floral trellises, tailored cigarette trousers, and scalloped dupatta.", "Silk Chiffon", "Soft Lilac", "#CDB8E0", ["S", "M", "L", "XL"], "12000.00", IMG_CASUAL_LAVENDER, 11, False),
    ("SC009", "formal", "Classic Black Formal Suit", "Tailored three-piece formal suit with tonal silk-thread neckline detailing and crisp straight-cut trousers.", "Tencel & Raw Silk", "Charcoal Obsidian", "#29232B", ["XS", "S", "M", "L", "XL"], "8500.00", IMG_FORMAL_IVORY, 18, False),
    ("SC010", "formal", "Navy Blue Straight-Cut Suit", "Clean architectural straight-cut formal kurta paired with tailored trousers and gossamer organza dupatta.", "Cotton Silk", "Deep Indigo Navy", "#283655", ["XS", "S", "M", "L"], "10000.00", IMG_FORMAL_IVORY, 14, True),
    ("SC011", "formal", "Ivory Minimal Formal Set", "Warm ivory raw-silk suit finished with delicate deep burgundy geometric hand-embroidery along cuffs, hem, and dupatta.", "Pure Raw Silk", "Ivory & Burgundy", "#EAE2D6", ["XS", "S", "M", "L", "XL"], "13500.00", IMG_FORMAL_IVORY, 10, True),
    ("SC012", "formal", "Dusty Rose Office Suit", "Refined everyday formal set in muted rose-mauve with subtle pearl buttons and structured collar placket.", "Imported Cotton Silk", "Dusty Rose", "#C89FA8", ["S", "M", "L", "XL"], "7500.00", IMG_FORMAL_IVORY, 20, False),
    ("SC013", "casual", "Everyday Cotton Co-Ord", "Airy two-piece breathable cotton co-ord featuring relaxed wide-leg trousers and notched neckline kurta.", "Imported Combed Cotton", "Oatmeal Ivory", "#E5DDD0", ["XS", "S", "M", "L", "XL"], "4500.00", IMG_CASUAL_LAVENDER, 25, True),
    ("SC014", "casual", "Lavender Printed Kurta Set", "Artisanal botanical hand-block printed cotton kurta and striped wide-leg trouser set in signature soft lavender.", "Block-Printed Cotton", "Soft Lavender", "#D6C4E6", ["XS", "S", "M", "L", "XL"], "5800.00", IMG_CASUAL_LAVENDER, 22, True),
    ("SC015", "casual", "Classic White Casual Outfit", "Crisp ivory-white cotton ensemble accented with fine pintucks, lace trim, and effortless all-day drape.", "Swiss Lawn Cotton", "Crisp Ivory White", "#F7F5F0", ["XS", "S", "M", "L"], "6500.00", IMG_FORMAL_IVORY, 18, False),
    ("SC016", "bridal", "Champagne Gharara Bridal Ensemble", "Regal champagne tissue farshi gharara paired with hand-worked pearl kora dabka and trailing scalloped veil.", "Pure Silk Tissue", "Antique Champagne", "#DFC7A7", ["XS", "S", "M", "L"], "115000.00", IMG_BRIDAL_IVORY, 3, True),
    ("SC017", "bridal", "Plum Velvet Nikah Gown", "Sculpted deep plum-burgundy silk velvet gown accented with antique gold tilla borders and delicate pearl tassels.", "Micro Silk Velvet", "Royal Plum Burgundy", "#591D34", ["S", "M", "L", "XL"], "78500.00", IMG_BRIDAL_BURGUNDY, 5, False),
    ("SC018", "party-wear", "Blush Organza Anarkali", "Floor-grazing 16-panel flared organza anarkali finished with delicate rose-gold sitara motifs and raw silk trousers.", "Pure Silk Organza", "Blush Rose Ivory", "#E5C6C9", ["XS", "S", "M", "L", "XL"], "16500.00", IMG_BRIDAL_IVORY, 10, False),
    ("SC019", "party-wear", "Amethyst Silk Festive Kaftan", "Draped soft lavender and amethyst crepe-silk kaftan edged with hand-beaded crystal trim for effortless evening glamour.", "Lustre Crepe Silk", "Soft Amethyst", "#B69CD2", ["XS", "S", "M", "L", "XL"], "13000.00", IMG_CASUAL_LAVENDER, 14, False),
    ("SC020", "party-wear", "Ivory Pearl Reception Saree", "Pre-pleated liquid satin ivory saree featuring a hand-embellished pearl blouse and scalloped champagne border.", "Liquid Satin Silk", "Pearl Ivory", "#F3EDE2", ["XS", "S", "M", "L"], "19500.00", IMG_PARTY_CHAMPAGNE, 8, True),
    ("SC021", "formal", "Sage Silk Tunic & Culottes", "Tailored ivory-sage raw silk tunic paired with architectural wide-leg culottes and minimalist thread-work cuffs.", "Katan Silk Blend", "Muted Sage Ivory", "#D9DFD5", ["XS", "S", "M", "L", "XL"], "9200.00", IMG_FORMAL_IVORY, 16, False),
    ("SC022", "formal", "Burgundy Tissue Tailored Set", "Structured deep burgundy silk-tissue shirt paired with tapered cigarette trousers and a gossamer gold-edged dupatta.", "Silk Tissue & Crepe", "Deep Burgundy", "#6B233F", ["S", "M", "L", "XL"], "11500.00", IMG_BRIDAL_BURGUNDY, 12, False),
    ("SC023", "casual", "Ivory Chikankari Breeze Kurta", "Featherlight breathable ivory cotton kurta enriched with tonal schiffli chikankari embroidery for warm afternoons.", "Chikankari Lawn Cotton", "Soft Cream Ivory", "#F5F0E6", ["XS", "S", "M", "L", "XL"], "3800.00", IMG_FORMAL_IVORY, 28, False),
    ("SC024", "casual", "Pastel Lilac Linen Co-Ord", "Two-piece washed lilac linen-cotton co-ord featuring mother-of-pearl buttons and relaxed wide-leg trousers.", "Washed Linen Cotton", "Pastel Lilac", "#DFD2EB", ["XS", "S", "M", "L", "XL"], "5200.00", IMG_CASUAL_LAVENDER, 24, False),
]


def seed_catalog():
    slug_to_cat = {}
    for cat_data in SEED_CATEGORIES:
        cat = Category.query.filter_by(slug=cat_data["slug"]).first()
        if not cat:
            cat = Category(**cat_data)
            db.session.add(cat)
            db.session.flush()
        slug_to_cat[cat.slug] = cat

    for (
        sku,
        cat_slug,
        name,
        description,
        fabric,
        color_name,
        color_hex,
        sizes,
        price,
        image_url,
        stock_qty,
        is_featured,
    ) in SEED_PRODUCTS:
        if Product.query.filter_by(sku=sku).first():
            continue
        cat = slug_to_cat[cat_slug]
        prod = Product(
            sku=sku,
            category_id=cat.id,
            name=name,
            description=description,
            fabric=fabric,
            color_name=color_name,
            color_hex=color_hex,
            sizes=sizes,
            price=Decimal(price),
            image_url=image_url,
            stock_qty=stock_qty,
            is_active=True,
            is_featured=is_featured,
        )
        db.session.add(prod)
        db.session.flush()

        db.session.add(
            ProductImage(
                product_id=prod.id,
                image_url=image_url,
                caption=name,
                sort_order=0,
            )
        )
        db.session.add(
            ProductImage(
                product_id=prod.id,
                image_url=IMG_HERO,
                caption="Atelier studio showcase",
                sort_order=1,
            )
        )

    db.session.commit()
