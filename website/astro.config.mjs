import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { sidebar } from "./src/sidebar.mjs";
import { dawnString } from "./src/lib/dawn.mjs";

// Code frames follow the theme: Rosé Pine Dawn, warm like the cream page, in light; Tokyo Night in dark.
// The chrome colours below are taken from each theme.
const plates = {
  light: { bg: "#fffaf3", bar: "#f2e9e1", line: "#dfdad9", mute: "#64606c", ink: "#575279", accent: "#286983" },
  dark: { bg: "#1a1b26", bar: "#16161e", line: "#2a2e42", mute: "#6b7394", ink: "#c0caf5", accent: "#7aa2f7" },
};
// Each override resolves per theme, so one setting covers both frames.
const plate = Object.fromEntries(Object.keys(plates.light).map((key) => [key, ({ theme }) => plates[theme.type][key]]));

export default defineConfig({
  site: "https://zinc.carbonsoft.sh",
  // Every page inlines its CSS, so the first paint waits on no stylesheet request.
  build: { inlineStylesheets: "always" },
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
        SocialIcons: "./src/components/SocialIcons.astro",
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
        themes: ["tokyo-night", "rose-pine-dawn"],
        // Rosé Pine Dawn prints strings in gold, which turns ochre once darkened to read on the plate; use moss green.
        customizeTheme: (theme) => {
          if (theme.name !== "rose-pine-dawn") return;
          for (const rule of theme.settings) {
            if (rule.settings?.foreground?.toLowerCase().startsWith("#ea9d34")) rule.settings.foreground = dawnString;
          }
        },
        useStarlightDarkModeSwitch: true,
        useStarlightUiThemeColors: false,
        // Code styles go inline with the page CSS rather than in a stylesheet that blocks the first paint.
        emitExternalStylesheet: false,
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
            inlineButtonBackground: plate.line,
            inlineButtonForeground: plate.ink,
            inlineButtonBorder: plate.line,
            inlineButtonBorderOpacity: "1",
            tooltipSuccessBackground: plate.accent,
            tooltipSuccessForeground: plate.bg,
          },
        },
      },
    }),
  ],
});
