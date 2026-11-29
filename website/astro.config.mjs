import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { ExpressiveCodeTheme } from "@astrojs/starlight/expressive-code";
import { readFileSync } from "node:fs";
import { sidebar } from "./src/sidebar.mjs";

const carbonBlue = ExpressiveCodeTheme.fromJSONString(
  readFileSync(new URL("./src/themes/carbon-blue.json", import.meta.url), "utf-8"),
);

// The site is a two-colour print, cobalt and cream (the same as carbonsoft.sh). Code frames are cobalt plates
// with cream type; `line` and `mute` are cream thinned into the cobalt.
const plate = {
  bg: "#1b46c6",
  bar: "#1b46c6",
  line: "#4b6ac9",
  mute: "#a3b0de",
  ink: "#f3e9d2",
  light: "#fbf8ef",
};

export default defineConfig({
  site: "https://zinc.carbonsoft.sh",
  redirects: {
    "/getting-started/installation": "/guide/installation",
    "/getting-started/quick-start": "/guide/quickstart",
    "/getting-started/first-route": "/guide/first-route",
    "/guide/error-handling": "/guide/errors",
    "/guide/response": "/guide/responses-and-rendering",
    "/cookbook/hello-world": "/guide/quickstart",
    "/cookbook/cors": "/middleware/cors",
    "/cookbook/http2-server-push": "/cookbook/http2",
    "/cookbook/jsonp": "/guide/responses-and-rendering",
    "/cookbook/load-balancing": "/middleware/proxy",
    "/cookbook/subdomain": "/guide/routing",
    "/middleware/request-id": "/middleware/requestid",
    "/middleware/request-logger": "/middleware/logger",
    "/middleware/body-limit": "/middleware/bodylimit",
    "/middleware/context-timeout": "/middleware/timeout",
    "/middleware/rate-limiter": "/middleware/limiter",
    "/middleware/basic-auth": "/middleware/basicauth",
    "/middleware/key-auth": "/middleware/keyauth",
    "/middleware/casbin-auth": "/middleware/casbin",
    "/middleware/header-guards": "/middleware/contenttype",
    "/middleware/static": "/guide/static-files",
    "/middleware/jaeger": "/middleware/open-telemetry",
    "/middleware/body-dump": "/middleware/bodydump",
    "/middleware/method-override": "/middleware/methodoverride",
    "/middleware/trailing-slash": "/middleware/trailingslash",
    "/middleware/utility": "/middleware/overview",
    "/middleware/jwt": "/middleware/jwtauth",
    "/middleware/gzip": "/middleware/compress",
  },
  integrations: [
    starlight({
      title: "Zinc",
      favicon: "/favicon.png?v=20261129-z",
      customCss: ["@fontsource-variable/geist", "@fontsource-variable/geist-mono", "./src/styles/zinc.css"],
      editLink: {
        baseUrl: "https://github.com/0mjs/zinc/edit/dev/website/",
      },
      lastUpdated: true,
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/0mjs/zinc",
        },
      ],
      components: {
        Footer: "./src/components/Footer.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
        PageTitle: "./src/components/PageTitle.astro",
      },
      head: [
        {
          // One scheme only: whatever was chosen on an earlier visit, the page is the light print.
          tag: "script",
          content:
            "try{localStorage.setItem('starlight-theme','light')}catch(e){}document.documentElement.dataset.theme='light';",
        },
        {
          tag: "meta",
          attrs: { name: "theme-color", content: "#1b46c6" },
        },
        {
          tag: "link",
          attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        },
      ],
      sidebar,
      expressiveCode: {
        themes: [carbonBlue],
        useStarlightDarkModeSwitch: false,
        useStarlightUiThemeColors: false,
        styleOverrides: {
          borderRadius: "0px",
          borderColor: plate.line,
          codeFontFamily: "var(--sl-font-mono)",
          codeFontSize: "0.8rem",
          codeFontWeight: "450",
          codeLineHeight: "1.7",
          codePaddingBlock: "1rem",
          codePaddingInline: "1.15rem",
          uiFontFamily: "var(--sl-font-mono)",
          scrollbarThumbColor: plate.line,
          scrollbarThumbHoverColor: plate.mute,
          frames: {
            frameBoxShadowCssValue: "none",
            editorBackground: plate.bg,
            editorTabBarBackground: plate.bar,
            editorTabBarBorderColor: "transparent",
            editorTabBarBorderBottomColor: plate.line,
            editorActiveTabBackground: plate.bar,
            editorActiveTabForeground: plate.ink,
            editorActiveTabBorderColor: "transparent",
            editorActiveTabIndicatorTopColor: "transparent",
            editorActiveTabIndicatorBottomColor: "transparent",
            editorTabBorderRadius: "0",
            terminalBackground: plate.bg,
            terminalTitlebarBackground: plate.bar,
            terminalTitlebarForeground: plate.mute,
            terminalTitlebarBorderBottomColor: plate.line,
            terminalTitlebarDotsForeground: plate.ink,
            terminalTitlebarDotsOpacity: "1",
            inlineButtonBackground: plate.light,
            inlineButtonForeground: plate.ink,
            inlineButtonBorder: plate.line,
            inlineButtonBorderOpacity: "1",
            tooltipSuccessBackground: plate.light,
            tooltipSuccessForeground: plate.bg,
          },
        },
      },
    }),
  ],
});
