import node from "@astrojs/node";
import { defineConfig, envField } from "astro/config";

const secret = () => envField.string({ context: "server", access: "secret", optional: true });

// https://astro.build/config
export default defineConfig({
  adapter: node({ mode: "standalone" }),
  env: {
    schema: {
      CONTACT_EMAIL: secret(),
      CONTACT_FROM: secret(),
      SENDMAIL_PATH: secret(),
    },
  },
});
