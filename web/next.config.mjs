// Static export for GitHub Pages. The site is served from /LangWebsite/ on github.io,
// so every path is prefixed with the repository name.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/LangWebsite";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
