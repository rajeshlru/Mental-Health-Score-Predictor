import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@logo": path.resolve(
        "S:/Myself/Me/Self/Skills/Sls/MyProjects/ML/Regression/P1/Logo",
      ),
    },
  },
});
