import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/utils/geometryFactory.ts',
      name: 'GeometryFactory',
      fileName: (format) => `geometry-factory.${format}.js`,
    },
  },
});
