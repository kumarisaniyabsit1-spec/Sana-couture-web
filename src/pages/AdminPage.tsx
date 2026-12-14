import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  adminCreateProduct,
  adminFetchProducts,
  adminUpdateProduct,
} from '../api/store';
import type { AppUser, Category, Product } from '../types/store';
import { formatPKR } from '../utils/format';

interface AdminPageProps {
  user: AppUser | null;
  categories: Category[];
  onSignIn: () => void;
  onCatalogUpdated: () => void;
}

const STUDIO_IMAGES = [
  {
    label: 'Bridal Ivory Lehenga',
    url: '/src/assets/images/bridal_ivory_lehenga_1797180053367.jpg',
  },
  {
    label: 'Bridal Burgundy Lehenga',
    url: '/src/assets/images/bridal_burgundy_lehenga_1797180055236.jpg',
  },
  {
    label: 'Party Champagne Gown',
    url: '/src/assets/images/party_champagne_gown_1797180054290.jpg',
  },
  {
    label: 'Formal Ivory Silk Set',
    url: '/src/assets/images/formal_ivory_burgundy_1797180054747.jpg',
  },
  {
    label: 'Casual Lavender Kurta',
    url: '/src/assets/images/casual_lavender_kurta_1797180053196.jpg',
  },
];

export default function AdminPage({
  user,
  categories,
  onSignIn,
  onCatalogUpdated,
}: AdminPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categorySlug, setCategorySlug] = useState('formal');
  const [price, setPrice] = useState('12500');
  const [stockQty, setStockQty] = useState('8');
  const [fabric, setFabric] = useState('Pure Silk Organza');
  const [colorName, setColorName] = useState('Soft Lavender');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGES[3].url);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminFetchProducts();
      setProducts(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadProducts();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-20 text-center md:px-8">
        <h1 className="font-editorial text-4xl font-semibold text-[#29232B]">
          Atelier Admin Access
        </h1>
        <p className="mt-3 text-sm text-[#29232B]/70">
          Sign in with your authorized administrator Google account to manage Sana Couture
          inventory.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-6 rounded-sm bg-[#6B233F] px-6 py-3 text-xs font-medium text-[#FAF7F4] cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-20 text-center md:px-8">
        <h1 className="font-editorial text-3xl font-semibold text-[#29232B]">
          Administrator Access Required
        </h1>
        <p className="mt-2 text-sm text-[#29232B]/70">
          Signed in as {user.email}. Only authorized atelier managers can modify the catalogue.
        </p>
      </div>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await adminCreateProduct({
        sku,
        categorySlug,
        name,
        description,
        fabric,
        colorName,
        colorHex: '#6B233F',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        price: Number(price),
        imageUrl,
        stockQty: Number(stockQty),
        isFeatured: false,
      });
      setSku('');
      setName('');
      setDescription('');
      await loadProducts();
      onCatalogUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create dress.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (prod: Product) => {
    try {
      await adminUpdateProduct(prod.id, { isActive: !prod.isActive });
      await loadProducts();
      onCatalogUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleAdjustStock = async (prod: Product, delta: number) => {
    const nextQty = Math.max(0, prod.stockQty + delta);
    try {
      await adminUpdateProduct(prod.id, { stockQty: nextQty });
      await loadProducts();
      onCatalogUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock update failed.');
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 md:px-8">
      <p className="text-xs font-semibold tracking-[0.14em] text-[#6B233F] uppercase">
        Atelier Management
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#29232B]">
        Catalogue &amp; Inventory Studio
      </h1>

      {error && (
        <div role="alert" className="mt-6 rounded-sm bg-[#E9DFF2] p-4 text-sm text-[#6B233F]">
          {error}
        </div>
      )}

      {/* Add New Dress Form */}
      <form
        onSubmit={handleCreate}
        className="mt-8 rounded-sm border border-[#29232B]/10 bg-[#F4EFE9] p-6"
      >
        <h2 className="font-editorial text-2xl font-semibold text-[#29232B]">
          Add New Couture Piece
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            placeholder="SKU (e.g. SC016)"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Dress Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm"
          />
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            required
            placeholder="Price (PKR)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm tabular-nums"
          />
          <input
            type="text"
            required
            placeholder="Fabric"
            value={fabric}
            onChange={(e) => setFabric(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Colourway"
            value={colorName}
            onChange={(e) => setColorName(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="0"
            required
            placeholder="Stock Qty"
            value={stockQty}
            onChange={(e) => setStockQty(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm tabular-nums"
          />
          <select
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm"
          >
            {STUDIO_IMAGES.map((img) => (
              <option key={img.url} value={img.url}>
                {img.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Editorial description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-sm border border-[#29232B]/20 bg-white px-3 py-2 text-sm sm:col-span-2 lg:col-span-3"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#6B233F] px-5 py-2.5 text-xs font-semibold text-[#FAF7F4] hover:bg-[#52192F] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Create Dress'}</span>
          </button>
        </div>
      </form>

      {/* Inventory Table */}
      <div className="mt-10 overflow-x-auto rounded-sm border border-[#29232B]/10 bg-white/80">
        {loading ? (
          <p className="p-6 text-sm text-[#29232B]/65">Loading inventory...</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#29232B]/10 bg-[#F4EFE9] text-xs uppercase tracking-wider text-[#29232B]/70">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Dress</th>
                <th className="px-4 py-3">Collection</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#29232B]/10">
              {products.map((prod) => (
                <tr key={prod.id}>
                  <td className="px-4 py-3 font-medium tabular-nums">{prod.sku}</td>
                  <td className="px-4 py-3 font-medium">{prod.name}</td>
                  <td className="px-4 py-3 text-[#29232B]/70">{prod.categoryName}</td>
                  <td className="px-4 py-3 tabular-nums font-medium">{formatPKR(prod.price)}</td>
                  <td className="px-4 py-3 tabular-nums">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(prod, -1)}
                        className="rounded border border-[#29232B]/20 px-2 py-0.5 text-xs hover:border-[#6B233F] cursor-pointer"
                      >
                        -
                      </button>
                      <span>{prod.stockQty}</span>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(prod, 1)}
                        className="rounded border border-[#29232B]/20 px-2 py-0.5 text-xs hover:border-[#6B233F] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(prod)}
                      className={`rounded-sm px-3 py-1 text-xs font-medium cursor-pointer ${
                        prod.isActive
                          ? 'bg-[#6B233F] text-[#FAF7F4]'
                          : 'bg-[#29232B]/10 text-[#29232B]/70'
                      }`}
                    >
                      {prod.isActive ? 'Active' : 'Archived'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
