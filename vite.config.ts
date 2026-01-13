import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "path";
import { defineConfig } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";


const plugins = [react(), tailwindcss(), jsxLocPlugin(), vitePluginManusRuntime()];

export default defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    // Otimizações de performance
    minify: 'esbuild',
    // Code splitting inteligente
    rollupOptions: {
      output: {
        manualChunks: (id: string) => {
          // Vendor chunks
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/chart.js') || id.includes('node_modules/react-chartjs-2')) {
            return 'vendor-charts';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/sonner') || id.includes('node_modules/zustand')) {
            return 'vendor-utils';
          }
          // Feature chunks
          if (id.includes('Financial.tsx') || id.includes('BankAccountsCard') || id.includes('CreditCardsCard')) {
            return 'feature-financial';
          }
          if (id.includes('PMEDashboard') || id.includes('CompaniesCard') || id.includes('ClientsCard')) {
            return 'feature-pme';
          }
          if (id.includes('Affiliates.tsx') || id.includes('CommissionsCard')) {
            return 'feature-affiliates';
          }
          if (id.includes('AdvancedAnalytics') || id.includes('CommercialAnalysis')) {
            return 'feature-charts';
          }
          return undefined;
        },
      },
    } as any,
    // Limites de chunk
    chunkSizeWarningLimit: 1000,
    // Otimizações CSS
    cssCodeSplit: true,
    // Source maps apenas em desenvolvimento
    sourcemap: false,
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1",
    ],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
    // Otimizações de desenvolvimento
    middlewareMode: false,
    hmr: {
      protocol: 'https',
      host: 'localhost',
      port: 443,
    },
  },
  // Otimizações de cache
  cacheDir: '.vite',
});
