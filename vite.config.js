import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// إعدادات Vite: نستخدم إضافة React فقط
export default defineConfig({
  plugins: [react()],
});
