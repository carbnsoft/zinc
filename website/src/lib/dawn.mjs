// Rosé Pine Dawn's ink, darkened so every token reads at WCAG AA (4.5:1) on the cream code plate,
// including a marked line. These are the colours Expressive Code already derives for the docs pages,
// so the homepage's <Code> blocks print the same as the code on every other page.
// Strings are moss green rather than the theme's gold: gold darkened to pass turns ochre.
export const dawnString = "#3e6d34";

export const dawnInk = {
  "#797593": "#625f77", // subtle: punctuation
  "#9893a5": "#64606c", // muted: comments
  "#d7827e": "#8a5351", // rose: functions
  "#ea9d34": dawnString, // gold: strings
  "#56949f": "#3d6971", // foam: types
  "#907aa9": "#6c5c7f", // iris: parameters
  "#b4637a": "#8f4f61", // love: numbers
};

// Shiki transformer for Astro's <Code>: swaps each light-theme token colour for its readable ink.
// The dark colours ride along in --shiki-dark and are left alone.
export const dawnContrast = {
  name: "zinc:dawn-contrast",
  span(node) {
    const style = node.properties?.style;
    if (typeof style !== "string") return;
    node.properties.style = style.replace(/(^|;)color:(#[0-9a-f]{6})/i, (all, sep, hex) => {
      const ink = dawnInk[hex.toLowerCase()];
      return ink ? `${sep}color:${ink}` : all;
    });
  },
};
