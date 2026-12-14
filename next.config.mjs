const paths = ["/bank", "/virtual", "/virtuals", "/card"];

export default {
  // Other lockfiles above this folder would otherwise be taken for the root.
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
  // Inlined into the browser code at build time. An empty API_URL is valid:
  // the API is then called on the page's own domain.
  env: { API_URL: process.env.API_URL, PUPLIC_KEY: process.env.PUPLIC_KEY },
  // Rewrite sources ignore case, so links such as /Bank keep working.
  rewrites: async () => paths.map((path) => ({ source: path, destination: path })),
};
