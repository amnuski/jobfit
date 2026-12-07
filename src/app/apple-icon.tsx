// The icon iPhones and iPads show when someone adds JobFit to their home
// screen (Share → "Add to Home Screen"). Apple only accepts PNG or JPG, not
// SVG, so this file turns our icon.svg into a 180 × 180 PNG.
// The special file name apple-icon.tsx tells Next.js to add
// <link rel="apple-touch-icon" ...> to every page for us. Next makes the PNG
// once at build time, not per visit (see readIconSvg for why that needs care).
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";

// 180 × 180 px is the size iPhones use for home-screen icons. Next reads
// these two exports to fill in the <link> tag's sizes and type.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Reads icon.svg, so there's only one drawing to keep up to date.
// With cacheComponents (next.config), reading a file the async way would make
// Next build this icon on EVERY request instead of once. "use cache" saves the
// result, so the build can include it in the ready-made PNG. cacheLife("max")
// = keep it as long as possible; the file only changes when we redeploy.
async function readIconSvg() {
  "use cache";
  cacheLife("max");
  // process.cwd() is the project root while Next builds.
  return readFile(join(process.cwd(), "src/app/icon.svg"), "utf8");
}

export default async function AppleIcon() {
  const svg = await readIconSvg();
  // A "data URL": the whole SVG packed into one string that <img> can show,
  // instead of a link to a file.
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  // ImageResponse draws JSX into a PNG. It understands a limited set of
  // HTML and CSS (flexbox, no Tailwind classes), so styles are inline.
  return new ImageResponse(
    (
      // iOS rounds the corners itself and shows transparent pixels as black,
      // so the whole square is filled with the icon's navy first. Without
      // this, the SVG's own rounded corners would leave see-through gaps.
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0f172a" }}>
        {/* This lint rule suggests next/image, which is right for web pages but
            can't work here: ImageResponse only draws a plain <img>. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={size.width} height={size.height} alt="" />
      </div>
    ),
    size, // the PNG's width and height
  );
}
