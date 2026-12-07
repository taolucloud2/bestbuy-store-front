import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Backend URLs for local development. In Docker/AKS, nginx does this proxying instead.
const PRODUCT_SERVICE_URL =
  process.env.PRODUCT_SERVICE_URL || "http://localhost:3002";
const ORDER_SERVICE_URL =
  process.env.ORDER_SERVICE_URL || "http://localhost:3000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8080,
    proxy: {
      // /products -> product-service "/"
      "/products": {
        target: PRODUCT_SERVICE_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/products/, "") || "/",
      },
      // /order -> order-service "/"
      "/order": {
        target: ORDER_SERVICE_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/order/, "/api/orders"),
      },
    },
  },
});
