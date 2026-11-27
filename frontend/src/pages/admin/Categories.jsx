import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import { fetchCategories } from "../../services/productService";
import { setCategoryImage } from "../../services/adminService";
import getErrorMessage from "../../utils/errorMessage";
import ImageUploader from "../../components/ImageUploader";
import ErrorMessage from "../../components/ErrorMessage";

function CategoriesView({ initial }) {
  const [categories, setCategories] = useState(initial);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState(null);

  const save = async (category, image) => {
    setSavingId(category._id);
    setError(null);
    try {
      const updated = await setCategoryImage(category._id, image);
      setCategories((current) =>
        current.map((item) => (item._id === updated._id ? { ...item, image: updated.image } : item))
      );
    } catch (err) {
      setError(`${category.name}: ${getErrorMessage(err)}`);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section>
      <h1 className="font-display text-4xl font-medium text-primary">Category photos</h1>
      <p className="mt-2 max-w-xl text-foreground/70">
        These photos appear on the &ldquo;Shop by category&rdquo; cards on your homepage. A category without a photo
        uses the photo of one of its products, or a coloured design if it has none.
      </p>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {categories.map((category) => (
          <div key={category._id} className="rounded-2xl border border-primary/15 p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl font-medium text-primary">{category.name}</h2>
              <p className="text-sm text-foreground/60">
                {category.image
                  ? "Your own photo"
                  : category.coverImage
                  ? "Using a product photo"
                  : "No photo yet"}
              </p>
            </div>

            <div className="mt-4 max-w-[12rem]">
              <ImageUploader
                images={category.image?.url ? [category.image] : []}
                max={1}
                hint="Portrait photos look best."
                onAdd={(image) => save(category, image)}
                onRemove={() => save(category, null)}
                onMakeMain={() => {}}
              />
            </div>

            {savingId === category._id && <p className="mt-2 text-sm text-foreground/60">Saving...</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Categories() {
  const { data, loading, error, retry } = useFetch(fetchCategories);

  if (loading) return <p className="text-foreground/60" aria-busy="true">Loading categories...</p>;
  if (error) return <ErrorMessage message={error} onRetry={retry} />;

  return <CategoriesView initial={data} />;
}
