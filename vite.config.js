import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// إعدادات Vite: نستخدم إضافة React مع دعم مسار النشر (مثل GitHub Pages)
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || "/",
});
