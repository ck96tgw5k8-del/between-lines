import { defineConfig } from "vite";
import aitDevtools from "@apps-in-toss/devtools/unplugin";

// Turns the web page into the Toss version, so both share one index.html.
function tossPage() {
  const swap = (html, from, to) => {
    if (!html.includes(from)) throw new Error(`index.html no longer contains: ${from}`);
    return html.replace(from, to);
  };
  return {
    name: "toss-page",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        html = swap(html, '<html lang="ko">', '<html lang="ko" data-host="toss">');
        // Toss review requires pinch zoom to be off.
        html = swap(html, "viewport-fit=cover", "viewport-fit=cover, maximum-scale=1.0, user-scalable=no");
        html = html.replace(/^\s*<(link rel="(manifest|icon|apple-touch-icon)"|meta name="apple-).*\r?\n/gm, "");
        return swap(html, "</body>", '<script type="module" src="/toss/main.js"></script>\n</body>');
      },
    },
  };
}

export default defineConfig({
  plugins: [tossPage(), aitDevtools.vite()],
  build: { outDir: "dist" },
});
