import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // In development, /api calls are passed on to FastAPI.
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
