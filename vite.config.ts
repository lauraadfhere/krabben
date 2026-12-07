import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";

export default defineConfig({
  envDir: process.env.KRABBEN_CLOUDFLARE_ENV_DIR ?? process.cwd(),
  resolve: {
    alias: [
      {
        find: /^undici$/,
        replacement: fileURLToPath(
          new URL("./src/lib/appwrite/workers-undici.ts", import.meta.url)
        ),
      },
    ],
  },
  plugins: [
    vinext({
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
