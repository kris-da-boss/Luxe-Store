import { Link } from "react-router-dom";
import formatPrice from "../utils/formatPrice";
import optimizeImage from "../utils/imageUrl";
import { MAX_QUANTITY } from "../context/CartContext";
import { BagIcon } from "./Logo";

export default function CartItem({ item, onQuantityChange, onRemove }) {
  const options = [
    item.length && `Length: ${item.length}`,
    item.colour && `Colour: ${item.colour}`,
    item.texture && `Texture: ${item.texture}`,
  ].filter(Boolean);

  const stepButton =
    "flex h-11 w-11 items-center justify-center text-lg text-primary transition-colors hover:bg-primary/5 disabled:opacity-40";

  return (
    <li className="flex gap-4 py-6">
      <Link
        to={`/product/${item.slug}`}
        className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/[0.06] sm:h-32 sm:w-28"
        aria-label={`View ${item.name}`}
      >
        {item.image ? (
          <img src={optimizeImage(item.image, 300)} alt="" className="h-full w-full object-cover" />
        ) : (
          <BagIcon className="h-8 w-8 text-accent/60" />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/product/${item.slug}`} className="font-display text-lg font-medium leading-snug text-primary">
              {item.name}
            </Link>
            {options.length > 0 && (
              <p className="mt-1 text-sm text-foreground/60">{options.join(" \u00b7 ")}</p>
            )}
            <p className="mt-1 text-sm text-foreground/60">{formatPrice(item.price)} each</p>
          </div>
          <p className="shrink-0 font-medium text-primary">{formatPrice(item.price * item.quantity)}</p>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div role="group" aria-label={`Quantity of ${item.name}`} className="inline-flex items-center overflow-hidden rounded-full border border-primary/20">
            <button
              type="button"
              className={stepButton}
              aria-label="Decrease quantity"
              disabled={item.quantity <= 1}
              onClick={() => onQuantityChange(item.key, item.quantity - 1)}
            >
              &minus;
            </button>
            <span className="min-w-[2rem] text-center text-sm font-medium text-primary" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              className={stepButton}
              aria-label="Increase quantity"
              disabled={item.quantity >= MAX_QUANTITY}
              onClick={() => onQuantityChange(item.key, item.quantity + 1)}
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.key)}
            className="min-h-[44px] px-2 text-sm text-foreground/60 underline underline-offset-4 hover:text-primary"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
