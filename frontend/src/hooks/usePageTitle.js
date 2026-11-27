import { useEffect } from "react";
import storeConfig from "../config/storeConfig";

// Gives each page its own browser tab title and search-result description.
// With no title, the store's default ("Dbest Empire | ...") is used.
export default function usePageTitle(title, description) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${storeConfig.name}`
      : `${storeConfig.name} | ${storeConfig.tagline}`;

    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description || storeConfig.description);
  }, [title, description]);
}
