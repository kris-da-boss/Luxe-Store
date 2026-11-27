import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import storeHtml from "./vite.storeHtml.js";

export default defineConfig({
  plugins: [react(), storeHtml()],
});
