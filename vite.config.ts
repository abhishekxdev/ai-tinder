import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Removed optimizeDeps exclusion for lucide-react as it's not usually needed 
  // and can sometimes cause issues.
});
