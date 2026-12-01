import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import svgr from "vite-plugin-svgr";
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const variablesUrl = pathToFileURL(path.resolve(process.cwd(), 'src/scss/variables')).href;
const mixinsUrl = pathToFileURL(path.resolve(process.cwd(), 'src/scss/mixins')).href;


// https://vitejs.dev/config/
export default defineConfig({
  plugins: [ svgr(), react(), tsconfigPaths({root: __dirname})],
  resolve: {
    alias: {
      $fonts: resolve('./src/vendor/fonts'),
      $assets: resolve('./src/assets'),
    }
  },
  build: {
    assetsInlineLimit:0,
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @use "${variablesUrl}" as *;
          @use "${mixinsUrl}";
        `,
      },

    }
  },

})
