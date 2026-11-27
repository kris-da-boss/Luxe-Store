import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import storeConfig from "../config/storeConfig";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import { useCart } from "../context/CartContext";
import { fetchProduct } from "../services/productService";
import formatPrice from "../utils/formatPrice";
import optimizeImage from "../utils/imageUrl";
import { BagIcon } from "../components/Logo";
import OptionSelector from "../components/OptionSelector";
import WhatsAppButton from "../components/WhatsAppButton";
import ErrorMessage from "../components/ErrorMessage";

function DetailsSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8" aria-busy="true" aria-label="Loading">
      <div className="aspect-[4/5] animate-pulse rounded-2xl bg-primary/10 motion-reduce:animate-none" />
      <div className="space-y-4">
        <div className="h-4 w-1/4 animate-pulse rounded bg-primary/10 motion-reduce:animate-none" />
        <div className="h-10 w-3/4 animate-pulse rounded bg-primary/10 motion-reduce:animate-none" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-primary/10 motion-reduce:animate-none" />
        <div className="h-24 w-full animate-pulse rounded bg-primary/10 motion-reduce:animate-none" />
      </div>
    </div>
  );
}

function ProductView({ product }) {
  const { name: storeName } = storeConfig;
  usePageTitle(product.name, product.description ? product.description.slice(0, 155) : undefined);
  const [choice, setChoice] = useState({ length: null, colour: null, texture: null });
  const [activeImage, setActiveImage] = useState(0);

  const lengthPrices = product.lengthPrices || [];
  const colours = product.options?.colours || [];
  const textures = product.options?.textures || [];
  const images = product.images || [];

  // The first choice is selected until the customer picks another
  const length = choice.length ?? lengthPrices[0]?.label;
  const colour = choice.colour ?? colours[0];
  const texture = choice.texture ?? textures[0];

  const selectedLength = lengthPrices.find((item) => item.label === length);
  const price = selectedLength ? selectedLength.price : product.price;

  // Add to cart, with a short confirmation
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 4000);
    return () => clearTimeout(timer);
  }, [added]);

  const handleAddToCart = () => {
    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      categoryName: product.category?.name || "",
      image: images[0]?.url || null,
      length: length || null,
      colour: colour || null,
      texture: texture || null,
      price,
    });
    setAdded(true);
  };

  // The message the customer sends on WhatsApp
  let message;
  if (product.inStock) {
    const lines = [`Hello ${storeName}, I would like to order:`, "", product.name];
    if (length) lines.push(`Length: ${length}`);
    if (colour) lines.push(`Colour: ${colour}`);
    if (texture) lines.push(`Texture: ${texture}`);
    lines.push(`Price: ${formatPrice(price)}`);
    message = lines.join("\n");
  } else {
    message = `Hello ${storeName}, will "${product.name}" be available again soon?`;
  }

  const backTo = product.category
    ? { to: `/shop?category=${product.category.slug}`, label: `Back to ${product.category.name}` }
    : { to: "/shop", label: "Back to the shop" };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        to={backTo.to}
        className="text-sm font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
      >
        {backTo.label}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Photos */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-primary/[0.06]">
            {images.length > 0 ? (
              <img
                src={optimizeImage(images[activeImage]?.url, 1000)}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <BagIcon className="h-16 w-16 text-accent/60" />
              </div>
            )}
            {!product.inStock && (
              <span className="absolute left-4 top-4 rounded-full bg-background px-3 py-1 text-xs font-medium text-primary">
                Sold out
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((image, index) => (
                <button
                  key={image.url}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show photo ${index + 1}`}
                  className={`h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    index === activeImage ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img src={optimizeImage(image.url, 160)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {product.category?.name && (
            <p className="text-sm text-foreground/60">{product.category.name}</p>
          )}
          <h1 className="mt-2 font-display text-3xl font-medium leading-tight text-primary sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-4 text-2xl font-medium text-primary">{formatPrice(price)}</p>
          {lengthPrices.length > 0 && (
            <p className="mt-1 text-sm text-foreground/60">The price changes with the length you choose.</p>
          )}

          {product.description && (
            <p className="mt-6 max-w-xl leading-relaxed text-foreground/80">{product.description}</p>
          )}

          <div className="mt-8 space-y-6">
            <OptionSelector
              label="Length"
              value={length}
              onChange={(value) => setChoice((c) => ({ ...c, length: value }))}
              options={lengthPrices.map((item) => ({ value: item.label, hint: formatPrice(item.price) }))}
            />
            <OptionSelector
              label="Colour"
              value={colour}
              onChange={(value) => setChoice((c) => ({ ...c, colour: value }))}
              options={colours.map((value) => ({ value }))}
            />
            <OptionSelector
              label="Texture"
              value={texture}
              onChange={(value) => setChoice((c) => ({ ...c, texture: value }))}
              options={textures.map((value) => ({ value }))}
            />
          </div>

          <div className="mt-10">
            {!product.inStock && (
              <p className="mb-4 text-foreground/70">This piece is currently sold out.</p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              {product.inStock && (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-4 text-base font-medium text-background transition-colors hover:bg-primary/85"
                >
                  Add to cart
                </button>
              )}
              <WhatsAppButton
                size="lg"
                label={product.inStock ? "Order on WhatsApp" : "Ask about availability"}
                message={message}
              />
            </div>
            <p role="status" aria-live="polite" className="mt-4 min-h-[1.5rem] text-sm text-foreground/70">
              {added && (
                <>
                  Added to your cart.{" "}
                  <Link
                    to="/cart"
                    className="font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
                  >
                    View cart
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProductDetails() {
  const { slug } = useParams();
  const { data: product, loading, error, retry } = useFetch(() => fetchProduct(slug), [slug]);

  if (loading) return <DetailsSkeleton />;

  if (error) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 sm:py-24">
        <ErrorMessage message={error} onRetry={retry} />
        <p className="mt-6 text-center">
          <Link
            to="/shop"
            className="font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
          >
            Back to the shop
          </Link>
        </p>
      </section>
    );
  }

  // key resets the customer's choices when they open a different product
  return <ProductView key={product._id} product={product} />;
}
