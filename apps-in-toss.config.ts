import { defineConfig } from "@apps-in-toss/web-framework/config";
import settings from "./toss/settings.json";

export default defineConfig({
  appName: settings.appName,
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, withTitle: true, theme: "light" },
  webView: { bounces: false, pullToRefreshEnabled: false, overScrollMode: "never" },
  webBundleDir: "dist",
});
