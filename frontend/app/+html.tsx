import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * Web-only document shell: loads Encode Sans (Impallari Type, OFL) from
 * /public/fonts and themes the browser's own surfaces (selection, caret,
 * focus ring, scrollbars) from the libreta palette.
 */
const globalCss = `
@font-face {
  font-family: "Encode Sans";
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url("/fonts/encode-sans-latin.woff2") format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: "Encode Sans";
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url("/fonts/encode-sans-latin-ext.woff2") format("woff2");
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
html { color-scheme: light; -webkit-tap-highlight-color: rgba(31, 47, 143, 0.12); }
body { background-color: #F2F4F9; }
::selection { background: #FFE14D; color: #1E2128; }
input, textarea { caret-color: #1F2F8F; }
input::placeholder, textarea::placeholder { color: #6A7180; opacity: 1; }
:focus-visible { outline: 2px solid #1F2F8F; outline-offset: 2px; }
[role="button"], button, a { touch-action: manipulation; }
* { scrollbar-color: #C3C9DA transparent; scrollbar-width: thin; }
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0s !important; animation-duration: 0s !important; } }
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="es-AR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#1F2F8F" />
        <link rel="preload" href="/fonts/encode-sans-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: globalCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
