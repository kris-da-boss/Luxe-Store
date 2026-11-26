import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { fetchCategories, fetchProduct } from "../../services/productService";
import { createProduct, updateProduct } from "../../services/adminService";
import getErrorMessage from "../../utils/errorMessage";
import ImageUploader from "../../components/ImageUploader";
import ErrorMessage from "../../components/ErrorMessage";

const COMMON_LENGTHS = ["12 inches", "14 inches", "16 inches", "18 inches", "20 inches", "22 inches"];

// "Black, Dark Brown, Black" -> ["Black", "Dark Brown"]
const splitList = (text) => [...new Set(text.split(",").map((item) => item.trim()).filter(Boolean))];

const inputClass = (hasError) =>
  `w-full rounded-xl border bg-background px-4 py-3 text-base text-foreground placeholder:text-foreground/40 focus:border-primary ${
    hasError ? "border-red-600" : "border-primary/20"
  }`;

function Field({ id, label, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-primary">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-sm text-foreground/60">{hint}</p>}
      {error && <p className="mt-1.5 text-sm text-red-700">{error}</p>}
    </div>
  );
}

function ProductFormView({ product, categories }) {
  const navigate = useNavigate();
  const editing = Boolean(product);
  const existingLengths = product?.lengthPrices || [];

  const [values, setValues] = useState({
    name: product?.name || "",
    category: product?.category?._id || "",
    description: product?.description || "",
    colours: (product?.options?.colours || []).join(", "),
    textures: (product?.options?.textures || []).join(", "),
    inStock: product?.inStock ?? true,
    featured: product?.featured ?? false,
  });
  const [priceByLength, setPriceByLength] = useState(existingLengths.length > 0);
  const [price, setPrice] = useState(product && existingLengths.length === 0 ? String(product.price) : "");
  const [rows, setRows] = useState(existingLengths.map((item) => ({ label: item.label, price: String(item.price) })));
  const [images, setImages] = useState(product?.images || []);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // ---- checks (shown only after the first Save attempt) ----
  const errors = {};
  if (values.name.trim().length < 2) errors.name = "Enter the product name.";
  if (!values.category) errors.category = "Choose a category.";

  const isValidPrice = (text) => text.trim() !== "" && Number.isFinite(Number(text)) && Number(text) >= 0;
  if (priceByLength) {
    const labels = rows.map((row) => row.label.trim().toLowerCase());
    if (rows.length === 0) errors.pricing = "Add at least one length with its price.";
    else if (rows.some((row) => !row.label.trim() || !isValidPrice(row.price))) {
      errors.pricing = "Every length needs a name and a valid price.";
    } else if (new Set(labels).size !== labels.length) {
      errors.pricing = "The same length is listed twice.";
    }
  } else if (!isValidPrice(price)) {
    errors.pricing = "Enter a valid price in Naira.";
  }
  const showError = (field) => (attempted ? errors[field] : undefined);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const updateRow = (index, field, value) =>
    setRows((current) => current.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const addCommonLengths = () =>
    setRows((current) => {
      const existing = new Set(current.map((row) => row.label.toLowerCase()));
      const extra = COMMON_LENGTHS.filter((label) => !existing.has(label.toLowerCase()));
      return [...current, ...extra.map((label) => ({ label, price: "" }))];
    });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAttempted(true);
    setError(null);

    if (Object.keys(errors).length > 0) {
      setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }

    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      category: values.category,
      colours: splitList(values.colours),
      textures: splitList(values.textures),
      images,
      inStock: values.inStock,
      featured: values.featured,
    };
    if (priceByLength) {
      payload.lengthPrices = rows.map((row) => ({ label: row.label.trim(), price: Number(row.price) }));
    } else {
      payload.price = Number(price);
      payload.lengthPrices = [];
    }

    setSaving(true);
    try {
      if (editing) await updateProduct(product._id, payload);
      else await createProduct(payload);
      navigate("/admin/products");
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <Link to="/admin/products" className="text-sm font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
        Back to products
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium text-primary">
        {editing ? "Edit product" : "Add product"}
      </h1>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="space-y-5">
          <Field id="p-name" label="Product name" error={showError("name")}>
            <input id="p-name" name="name" type="text" value={values.name} onChange={handleChange}
              aria-invalid={Boolean(showError("name"))} className={inputClass(showError("name"))} />
          </Field>

          <Field id="p-category" label="Category" error={showError("category")}>
            <select id="p-category" name="category" value={values.category} onChange={handleChange}
              aria-invalid={Boolean(showError("category"))} className={inputClass(showError("category"))}>
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field id="p-description" label="Description">
            <textarea id="p-description" name="description" rows={4} maxLength={2000} value={values.description}
              onChange={handleChange} className={inputClass(false)} />
          </Field>
        </div>

        <div>
          <h2 className="font-display text-2xl font-medium text-primary">Price</h2>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Pricing type">
            {[
              { value: false, label: "One price" },
              { value: true, label: "Price depends on length" },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={priceByLength === option.value}
                onClick={() => setPriceByLength(option.value)}
                className={`min-h-[44px] rounded-full border px-5 py-2 text-sm transition-colors ${
                  priceByLength === option.value
                    ? "border-primary bg-primary text-background"
                    : "border-primary/20 text-foreground hover:border-primary"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {!priceByLength ? (
            <div className="mt-5">
              <Field id="p-price" label="Price (&#8358;)" error={showError("pricing")}>
                <input id="p-price" type="number" inputMode="numeric" min="0" value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  aria-invalid={Boolean(showError("pricing"))} className={inputClass(showError("pricing"))} />
              </Field>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {rows.map((row, index) => (
                <div key={index} className="flex items-start gap-2">
                  <input type="text" aria-label={`Length ${index + 1} name`} placeholder="e.g. 18 inches" value={row.label}
                    onChange={(event) => updateRow(index, "label", event.target.value)}
                    aria-invalid={Boolean(showError("pricing")) && !row.label.trim()}
                    className={`${inputClass(showError("pricing") && !row.label.trim())} flex-1`} />
                  <input type="number" inputMode="numeric" min="0" aria-label={`Length ${index + 1} price`} placeholder="Price (&#8358;)"
                    value={row.price} onChange={(event) => updateRow(index, "price", event.target.value)}
                    aria-invalid={Boolean(showError("pricing")) && !isValidPrice(row.price)}
                    className={`${inputClass(showError("pricing") && !isValidPrice(row.price))} w-36`} />
                  <button type="button" onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
                    aria-label={`Remove length ${index + 1}`}
                    className="flex h-12 w-11 shrink-0 items-center justify-center text-red-700">
                    &times;
                  </button>
                </div>
              ))}

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                <button type="button" onClick={() => setRows((current) => [...current, { label: "", price: "" }])}
                  className="min-h-[44px] font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
                  Add a length
                </button>
                <button type="button" onClick={addCommonLengths}
                  className="min-h-[44px] font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
                  Add 12 to 22 inch rows
                </button>
              </div>
              {showError("pricing") && <p className="text-sm text-red-700">{errors.pricing}</p>}
              <p className="text-sm text-foreground/60">The cheapest length is shown as the &ldquo;From&rdquo; price.</p>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <h2 className="font-display text-2xl font-medium text-primary">Options</h2>
          <Field id="p-colours" label="Colours" hint="Separate with commas, e.g. Natural Black, Dark Brown. Leave empty if none.">
            <input id="p-colours" name="colours" type="text" value={values.colours} onChange={handleChange} className={inputClass(false)} />
          </Field>
          <Field id="p-textures" label="Textures" hint="Separate with commas, e.g. Straight, Body Wave. Leave empty if none.">
            <input id="p-textures" name="textures" type="text" value={values.textures} onChange={handleChange} className={inputClass(false)} />
          </Field>
        </div>

        <div>
          <h2 className="font-display text-2xl font-medium text-primary">Photos</h2>
          <div className="mt-4">
            <ImageUploader
              images={images}
              onAdd={(image) => setImages((current) => [...current, image])}
              onRemove={(index) => setImages((current) => current.filter((_, i) => i !== index))}
              onMakeMain={(index) =>
                setImages((current) => [current[index], ...current.filter((_, i) => i !== index)])
              }
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-foreground/80">
            <input type="checkbox" name="inStock" checked={values.inStock} onChange={handleChange} className="h-5 w-5 accent-primary" />
            In stock
          </label>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-foreground/80">
            <input type="checkbox" name="featured" checked={values.featured} onChange={handleChange} className="h-5 w-5 accent-primary" />
            Show in &ldquo;Featured pieces&rdquo; on the homepage
          </label>
        </div>

        <div className="flex flex-col gap-3 border-t border-primary/10 pt-6 sm:flex-row">
          <button type="submit" disabled={saving}
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-4 text-base font-medium text-background transition-colors hover:bg-primary/85 disabled:opacity-60">
            {saving ? "Saving..." : "Save product"}
          </button>
          <Link to="/admin/products"
            className="inline-flex items-center justify-center rounded-full border border-primary/30 px-8 py-4 text-base font-medium text-primary">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
}

export default function ProductForm() {
  const { slug } = useParams();
  const categories = useFetch(fetchCategories);
  const product = useFetch(() => (slug ? fetchProduct(slug) : Promise.resolve(null)), [slug]);

  if (categories.loading || product.loading) {
    return <p className="text-foreground/60" aria-busy="true">Loading...</p>;
  }

  const error = categories.error || product.error;
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => {
          categories.retry();
          product.retry();
        }}
      />
    );
  }

  // key resets the form when a different product is opened
  return <ProductFormView key={product.data?._id || "new"} product={product.data} categories={categories.data} />;
}
