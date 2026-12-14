import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { and, asc, desc, eq, ilike, inArray, lte, or, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { categories, orderItems, orders, productImages, products } from './src/db/schema.ts';
import { ensureCatalogSeeded } from './src/db/seed.ts';
import { optionalAuth, requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

function parsePositiveBudget(raw: unknown): string | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const trimmed = String(raw).trim();
  if (!trimmed || !/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) return null;
  return num.toFixed(2);
}

function serializeProduct(
  row: typeof products.$inferSelect,
  category?: typeof categories.$inferSelect | null,
  images?: (typeof productImages.$inferSelect)[],
) {
  return {
    id: row.id,
    sku: row.sku,
    categoryId: row.categoryId,
    categoryName: category?.name ?? '',
    categorySlug: category?.slug ?? '',
    name: row.name,
    description: row.description,
    fabric: row.fabric,
    colorName: row.colorName,
    colorHex: row.colorHex,
    sizes: row.sizes,
    price: Number(row.price),
    priceFormatted: row.price,
    imageUrl: row.imageUrl,
    stockQty: row.stockQty,
    isActive: row.isActive,
    isFeatured: row.isFeatured,
    images:
      images && images.length > 0
        ? images
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((img) => ({
              id: img.id,
              imageUrl: img.imageUrl,
              caption: img.caption,
              sortOrder: img.sortOrder,
            }))
        : [{ id: 0, imageUrl: row.imageUrl, caption: row.name, sortOrder: 0 }],
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'sana-couture-api' });
  });

  // Categories
  app.get('/api/categories', async (_req, res) => {
    try {
      await ensureCatalogSeeded();
      const cats = await db.select().from(categories).orderBy(asc(categories.id));
      res.json({ categories: cats });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      res.status(500).json({ error: 'Could not load collections. Please try again.' });
    }
  });

  // Core Budget Finder PostgreSQL endpoint (MUST be registered before /api/products/:id)
  app.get('/api/products/budget', async (req, res) => {
    const parsedMax = parsePositiveBudget(req.query['max']);
    if (parsedMax === null) {
      res.status(400).json({ error: 'Enter a valid non-negative budget in PKR.' });
      return;
    }

    const categorySlug =
      typeof req.query['category'] === 'string' ? req.query['category'].trim().toLowerCase() : '';

    try {
      await ensureCatalogSeeded();

      const conditions = [eq(products.isActive, true), lte(products.price, parsedMax)];

      if (categorySlug && categorySlug !== 'all') {
        const matchedCats = await db
          .select()
          .from(categories)
          .where(eq(categories.slug, categorySlug))
          .limit(1);
        if (matchedCats.length === 0) {
          res.json({ maxBudget: Number(parsedMax), products: [] });
          return;
        }
        conditions.push(eq(products.categoryId, matchedCats[0].id));
      }

      const rows = await db
        .select({
          product: products,
          category: categories,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(and(...conditions))
        .orderBy(asc(products.price), asc(products.id));

      res.json({
        maxBudget: Number(parsedMax),
        products: rows.map((r) => serializeProduct(r.product, r.category)),
      });
    } catch (error) {
      console.error('Failed to execute budget query:', error);
      res.status(500).json({ error: 'Could not load dresses for this budget. Please try again.' });
    }
  });

  // List products with optional category, maxPrice, size, featured, search query
  app.get('/api/products', async (req, res) => {
    try {
      await ensureCatalogSeeded();

      const categorySlug =
        typeof req.query['category'] === 'string' ? req.query['category'].trim().toLowerCase() : '';
      const rawMax = req.query['max'];
      const sizeFilter = typeof req.query['size'] === 'string' ? req.query['size'].trim().toUpperCase() : '';
      const featuredOnly = req.query['featured'] === 'true';
      const searchQ = typeof req.query['q'] === 'string' ? req.query['q'].trim() : '';

      const conditions = [eq(products.isActive, true)];

      if (categorySlug && categorySlug !== 'all') {
        const matchedCat = await db
          .select()
          .from(categories)
          .where(eq(categories.slug, categorySlug))
          .limit(1);
        if (matchedCat.length === 0) {
          res.json({ products: [] });
          return;
        }
        conditions.push(eq(products.categoryId, matchedCat[0].id));
      }

      if (rawMax !== undefined && String(rawMax).trim() !== '') {
        const parsedMax = parsePositiveBudget(rawMax);
        if (parsedMax === null) {
          res.status(400).json({ error: 'Invalid maximum price filter.' });
          return;
        }
        conditions.push(lte(products.price, parsedMax));
      }

      if (featuredOnly) {
        conditions.push(eq(products.isFeatured, true));
      }

      if (searchQ) {
        const pattern = `%${searchQ}%`;
        conditions.push(
          or(
            ilike(products.name, pattern),
            ilike(products.fabric, pattern),
            ilike(products.colorName, pattern),
          )!,
        );
      }

      const rows = await db
        .select({
          product: products,
          category: categories,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(and(...conditions))
        .orderBy(asc(products.id));

      const filteredRows =
        sizeFilter && sizeFilter !== 'ALL'
          ? rows.filter((r) => r.product.sizes.includes(sizeFilter))
          : rows;

      const productIds = filteredRows.map((r) => r.product.id);
      const imageRows =
        productIds.length > 0
          ? await db
              .select()
              .from(productImages)
              .where(inArray(productImages.productId, productIds))
              .orderBy(asc(productImages.sortOrder))
          : [];

      const imagesByProduct = new Map<number, (typeof productImages.$inferSelect)[]>();
      for (const img of imageRows) {
        const list = imagesByProduct.get(img.productId) ?? [];
        list.push(img);
        imagesByProduct.set(img.productId, list);
      }

      res.json({
        products: filteredRows.map((r) =>
          serializeProduct(r.product, r.category, imagesByProduct.get(r.product.id)),
        ),
      });
    } catch (error) {
      console.error('Failed to list products:', error);
      res.status(500).json({ error: 'Could not load dresses. Please try again.' });
    }
  });

  // Get single product by ID or SKU
  app.get('/api/products/:id', async (req, res) => {
    try {
      await ensureCatalogSeeded();
      const rawId = req.params.id.trim();
      const numericId = Number(rawId);

      const whereClause =
        Number.isInteger(numericId) && numericId > 0
          ? eq(products.id, numericId)
          : eq(products.sku, rawId.toUpperCase());

      const rows = await db
        .select({
          product: products,
          category: categories,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(and(whereClause, eq(products.isActive, true)))
        .limit(1);

      if (rows.length === 0) {
        res.status(404).json({ error: 'Dress not found.' });
        return;
      }

      const target = rows[0];
      const imgs = await db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, target.product.id))
        .orderBy(asc(productImages.sortOrder));

      const relatedRows = await db
        .select({
          product: products,
          category: categories,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(
          and(
            eq(products.categoryId, target.product.categoryId),
            eq(products.isActive, true),
          ),
        )
        .orderBy(asc(products.id))
        .limit(6);

      res.json({
        product: serializeProduct(target.product, target.category, imgs),
        related: relatedRows
          .filter((r) => r.product.id !== target.product.id)
          .slice(0, 4)
          .map((r) => serializeProduct(r.product, r.category)),
      });
    } catch (error) {
      console.error('Failed to load product detail:', error);
      res.status(500).json({ error: 'Could not load dress details.' });
    }
  });

  // Create Order inside PostgreSQL transaction with server-side price & stock checks
  app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
    const body = req.body as {
      customerName?: unknown;
      email?: unknown;
      phone?: unknown;
      address?: unknown;
      city?: unknown;
      paymentMethod?: unknown;
      deliveryMethod?: unknown;
      items?: unknown;
    };

    const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
    const address = typeof body?.address === 'string' ? body.address.trim() : '';
    const city = typeof body?.city === 'string' ? body.city.trim() : '';
    const paymentMethod =
      typeof body?.paymentMethod === 'string' && body.paymentMethod.trim()
        ? body.paymentMethod.trim()
        : 'Cash on Delivery';
    const deliveryMethod =
      typeof body?.deliveryMethod === 'string' && body.deliveryMethod.trim()
        ? body.deliveryMethod.trim()
        : 'Standard Couture Courier';

    if (customerName.length < 2 || !email.includes('@') || phone.length < 7 || address.length < 5 || city.length < 2) {
      res.status(400).json({ error: 'Please complete all customer contact and delivery address fields.' });
      return;
    }

    if (!Array.isArray(body?.items) || body.items.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    const cleanItems: { productId: number; selectedSize: string; quantity: number }[] = [];
    for (const rawItem of body.items) {
      const itemObj = rawItem as { productId?: unknown; selectedSize?: unknown; quantity?: unknown };
      const productId = Number(itemObj?.productId);
      const quantity = Number(itemObj?.quantity);
      const selectedSize =
        typeof itemObj?.selectedSize === 'string' ? itemObj.selectedSize.trim().toUpperCase() : 'M';

      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0 || quantity > 20) {
        res.status(400).json({ error: 'Invalid bag item or quantity.' });
        return;
      }
      cleanItems.push({ productId, selectedSize, quantity });
    }

    try {
      await ensureCatalogSeeded();

      const createdOrder = await db.transaction(async (tx) => {
        const uniqueIds = Array.from(new Set(cleanItems.map((i) => i.productId)));
        const dbProducts = await tx
          .select()
          .from(products)
          .where(and(inArray(products.id, uniqueIds), eq(products.isActive, true)));

        const productMap = new Map(dbProducts.map((p) => [p.id, p]));

        // Aggregate requested quantities per productId to verify stock accurately
        const totalQtyByProduct = new Map<number, number>();
        for (const item of cleanItems) {
          const prod = productMap.get(item.productId);
          if (!prod) {
            throw new Error(`PRODUCT_UNAVAILABLE:${item.productId}`);
          }
          if (!prod.sizes.includes(item.selectedSize)) {
            throw new Error(`INVALID_SIZE:${prod.name}`);
          }
          totalQtyByProduct.set(item.productId, (totalQtyByProduct.get(item.productId) ?? 0) + item.quantity);
        }

        for (const [prodId, neededQty] of totalQtyByProduct.entries()) {
          const prod = productMap.get(prodId)!;
          if (prod.stockQty < neededQty) {
            throw new Error(`OUT_OF_STOCK:${prod.name}`);
          }
          // Decrement stock atomically inside transaction
          const updated = await tx
            .update(products)
            .set({ stockQty: sql`${products.stockQty} - ${neededQty}` })
            .where(and(eq(products.id, prodId), sql`${products.stockQty} >= ${neededQty}`))
            .returning();

          if (updated.length === 0) {
            throw new Error(`OUT_OF_STOCK:${prod.name}`);
          }
        }

        // Compute total strictly on the server in integer paisa/cents to avoid float drift
        let totalPaisa = 0;
        const lineSnapshots = cleanItems.map((item) => {
          const prod = productMap.get(item.productId)!;
          const unitPaisa = Math.round(Number(prod.price) * 100);
          totalPaisa += unitPaisa * item.quantity;
          return {
            productId: prod.id,
            productNameSnapshot: prod.name,
            unitPriceSnapshot: prod.price,
            selectedSize: item.selectedSize,
            quantity: item.quantity,
          };
        });

        const deliveryFeePaisa = totalPaisa >= 1500000 || deliveryMethod.includes('Standard') ? 0 : 50000;
        const grandTotalStr = ((totalPaisa + deliveryFeePaisa) / 100).toFixed(2);
        const orderReference = `SC-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;

        const [insertedOrder] = await tx
          .insert(orders)
          .values({
            orderReference,
            userId: req.dbUser?.id ?? null,
            customerName,
            email,
            phone,
            address,
            city,
            paymentMethod,
            deliveryMethod,
            status: 'Confirmed',
            totalAmount: grandTotalStr,
          })
          .returning();

        const insertedItems = await tx
          .insert(orderItems)
          .values(
            lineSnapshots.map((line) => ({
              orderId: insertedOrder.id,
              ...line,
            })),
          )
          .returning();

        return {
          ...insertedOrder,
          totalAmount: Number(insertedOrder.totalAmount),
          deliveryFee: deliveryFeePaisa / 100,
          items: insertedItems.map((it) => ({
            ...it,
            unitPriceSnapshot: Number(it.unitPriceSnapshot),
          })),
        };
      });

      res.status(201).json({ order: createdOrder });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg.startsWith('PRODUCT_UNAVAILABLE:')) {
        res.status(400).json({ error: 'One of the selected dresses is no longer available.' });
        return;
      }
      if (msg.startsWith('INVALID_SIZE:')) {
        res.status(400).json({ error: `Please choose an available size for ${msg.split(':')[1]}.` });
        return;
      }
      if (msg.startsWith('OUT_OF_STOCK:')) {
        res.status(409).json({ error: `Insufficient atelier stock for ${msg.split(':')[1]}.` });
        return;
      }
      console.error('Order transaction failed:', error);
      res.status(500).json({ error: 'Unable to place your order right now. Please try again.' });
    }
  });

  // Authenticated user info
  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({
      user: req.dbUser
        ? {
            id: req.dbUser.id,
            name: req.dbUser.name,
            email: req.dbUser.email,
            role: req.dbUser.role,
          }
        : null,
    });
  });

  // Authenticated user's order history
  app.get('/api/orders/my', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const userOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt));

      const orderIds = userOrders.map((o) => o.id);
      const items =
        orderIds.length > 0
          ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
          : [];

      const itemsByOrder = new Map<number, (typeof orderItems.$inferSelect)[]>();
      for (const item of items) {
        const list = itemsByOrder.get(item.orderId) ?? [];
        list.push(item);
        itemsByOrder.set(item.orderId, list);
      }

      res.json({
        orders: userOrders.map((o) => ({
          ...o,
          totalAmount: Number(o.totalAmount),
          items: (itemsByOrder.get(o.id) ?? []).map((it) => ({
            ...it,
            unitPriceSnapshot: Number(it.unitPriceSnapshot),
          })),
        })),
      });
    } catch (error) {
      console.error('Failed to fetch user orders:', error);
      res.status(500).json({ error: 'Could not load your orders.' });
    }
  });

  // Admin: list all products (including inactive)
  app.get('/api/admin/products', requireAuth, requireAdmin, async (_req, res) => {
    try {
      await ensureCatalogSeeded();
      const rows = await db
        .select({
          product: products,
          category: categories,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .orderBy(asc(products.id));

      res.json({
        products: rows.map((r) => serializeProduct(r.product, r.category)),
      });
    } catch (error) {
      console.error('Admin product list failed:', error);
      res.status(500).json({ error: 'Failed to load catalogue.' });
    }
  });

  // Admin: create product
  app.post('/api/admin/products', requireAuth, requireAdmin, async (req, res) => {
    const body = req.body as {
      sku?: unknown;
      categorySlug?: unknown;
      name?: unknown;
      description?: unknown;
      fabric?: unknown;
      colorName?: unknown;
      colorHex?: unknown;
      sizes?: unknown;
      price?: unknown;
      imageUrl?: unknown;
      stockQty?: unknown;
      isFeatured?: unknown;
    };

    const sku = typeof body?.sku === 'string' ? body.sku.trim().toUpperCase() : '';
    const categorySlug = typeof body?.categorySlug === 'string' ? body.categorySlug.trim().toLowerCase() : '';
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';
    const fabric = typeof body?.fabric === 'string' ? body.fabric.trim() : 'Pure Silk';
    const colorName = typeof body?.colorName === 'string' ? body.colorName.trim() : 'Ivory';
    const colorHex = typeof body?.colorHex === 'string' ? body.colorHex.trim() : '#FAF7F4';
    const parsedPrice = parsePositiveBudget(body?.price as string | number);
    const stockQty = Number(body?.stockQty ?? 10);
    const imageUrl =
      typeof body?.imageUrl === 'string' && body.imageUrl.startsWith('/src/assets/images/')
        ? body.imageUrl
        : '/src/assets/images/formal_ivory_burgundy_1797180054747.jpg';
    const sizes =
      Array.isArray(body?.sizes) && body.sizes.length > 0
        ? body.sizes.map((s) => String(s).trim().toUpperCase()).filter(Boolean)
        : ['S', 'M', 'L'];

    if (!sku || !name || !description || parsedPrice === null || !Number.isInteger(stockQty) || stockQty < 0) {
      res.status(400).json({ error: 'Valid SKU, name, description, non-negative PKR price, and stock are required.' });
      return;
    }

    try {
      const cat = await db
        .select()
        .from(categories)
        .where(eq(categories.slug, categorySlug))
        .limit(1);

      if (cat.length === 0) {
        res.status(400).json({ error: 'Select a valid collection category.' });
        return;
      }

      const [created] = await db
        .insert(products)
        .values({
          sku,
          categoryId: cat[0].id,
          name,
          description,
          fabric,
          colorName,
          colorHex,
          sizes,
          price: parsedPrice,
          imageUrl,
          stockQty,
          isActive: true,
          isFeatured: Boolean(body?.isFeatured),
        })
        .returning();

      await db.insert(productImages).values({
        productId: created.id,
        imageUrl,
        caption: created.name,
        sortOrder: 0,
      });

      res.status(201).json({ product: serializeProduct(created, cat[0]) });
    } catch (error) {
      console.error('Admin create product failed:', error);
      res.status(500).json({ error: 'Could not create product. Ensure SKU is unique.' });
    }
  });

  // Admin: update product price, stock, or active status
  app.patch('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }

    const body = req.body as {
      price?: unknown;
      stockQty?: unknown;
      isActive?: unknown;
      isFeatured?: unknown;
      name?: unknown;
    };

    const updates: Partial<typeof products.$inferInsert> = {};

    if (body.price !== undefined) {
      const parsedPrice = parsePositiveBudget(body.price as string | number);
      if (parsedPrice === null) {
        res.status(400).json({ error: 'Price must be a valid non-negative number.' });
        return;
      }
      updates.price = parsedPrice;
    }
    if (body.stockQty !== undefined) {
      const qty = Number(body.stockQty);
      if (!Number.isInteger(qty) || qty < 0) {
        res.status(400).json({ error: 'Stock quantity must be a non-negative integer.' });
        return;
      }
      updates.stockQty = qty;
    }
    if (typeof body.isActive === 'boolean') {
      updates.isActive = body.isActive;
    }
    if (typeof body.isFeatured === 'boolean') {
      updates.isFeatured = body.isFeatured;
    }
    if (typeof body.name === 'string' && body.name.trim()) {
      updates.name = body.name.trim();
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No valid update fields provided.' });
      return;
    }

    try {
      const updated = await db
        .update(products)
        .set(updates)
        .where(eq(products.id, id))
        .returning();

      if (updated.length === 0) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const cat = await db
        .select()
        .from(categories)
        .where(eq(categories.id, updated[0].categoryId))
        .limit(1);

      res.json({ product: serializeProduct(updated[0], cat[0]) });
    } catch (error) {
      console.error('Admin update product failed:', error);
      res.status(500).json({ error: 'Could not update product.' });
    }
  });

  // Vite dev middleware or production static assets
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sana Couture server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
