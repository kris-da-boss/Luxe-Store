import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProducts } from "../../services/productService";
import { deleteProduct } from "../../services/adminService";
import getErrorMessage from "../../utils/errorMessage";
import formatPrice from "../../utils/formatPrice";
import optimizeImage from "../../utils/imageUrl";
import ErrorMessage from "../../components/ErrorMessage";
import { BagIcon } from "../../components/Logo";

const PAGE_SIZE = 20;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 0, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchProducts({ sort: "newest", page: 1, limit: PAGE_SIZE })
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products);
        setMeta({ page: data.page, pages: data.pages, total: data.total });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const loadMore = async () => {
    setLoadingMore(true);
    setActionError(null);
    try {
      const data = await fetchProducts({ sort: "newest", page: meta.page + 1, limit: PAGE_SIZE });
      setProducts((current) => [...current, ...data.products]);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This also removes its photos and cannot be undone.`)) return;

    setDeletingId(product._id);
    setActionError(null);
    try {
      await deleteProduct(product._id);
      setProducts((current) => current.filter((item) => item._id !== product._id));
      setMeta((current) => ({ ...current, total: current.total - 1 }));
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-medium text-primary">Products</h1>
          {!loading && !error && (
            <p className="mt-1 text-sm text-foreground/60">
              {meta.total} {meta.total === 1 ? "product" : "products"}
            </p>
          )}
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-primary/85"
        >
          Add product
        </Link>
      </div>

      {actionError && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {actionError}
        </p>
      )}

      <div className="mt-8">
        {loading && (
          <p className="text-foreground/60" aria-busy="true">
            Loading products...
          </p>
        )}

        {error && <ErrorMessage message={error} onRetry={() => setAttempt((n) => n + 1)} />}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-primary/15 px-6 py-14 text-center">
            <p className="font-display text-xl text-primary">No products yet</p>
            <p className="mt-2 text-foreground/70">Add your first product to start selling.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <ul className="divide-y divide-primary/10 border-y border-primary/10">
              {products.map((product) => (
                <li key={product._id} className="flex gap-4 py-5">
                  <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/[0.06]">
                    {product.images?.[0]?.url ? (
                      <img src={optimizeImage(product.images[0].url, 160)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <BagIcon className="h-6 w-6 text-accent/60" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-medium leading-snug text-primary">{product.name}</p>
                    <p className="mt-0.5 text-sm text-foreground/60">
                      {product.category?.name} &middot; From {formatPrice(product.price)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      {!product.inStock && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">Sold out</span>
                      )}
                      {product.featured && (
                        <span className="rounded-full bg-accent/30 px-2.5 py-1 text-primary">Featured</span>
                      )}
                      {product.images?.length === 0 && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-foreground/70">No photos</span>
                      )}
                    </div>
                    <div className="mt-2 flex gap-5 text-sm">
                      <Link
                        to={`/admin/products/${product.slug}/edit`}
                        className="flex min-h-[44px] items-center font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product._id}
                        className="min-h-[44px] text-red-700 underline underline-offset-4 disabled:opacity-60"
                      >
                        {deletingId === product._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {meta.page < meta.pages && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center justify-center rounded-full border border-primary px-8 py-3.5 font-medium text-primary transition-colors hover:bg-primary hover:text-background disabled:opacity-60"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
