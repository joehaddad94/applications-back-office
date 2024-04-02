module.exports = [
  "strapi::logger",
  "strapi::errors",
  "strapi::security",
  "strapi::poweredBy",
  {
    name: "strapi::cors",
    config: {
      headers: "*",
      origin: [
        "https://king-prawn-app-hul34.ondigitalocean.app",
        // "https://sea-lion-app-gjf28.ondigitalocean.app",
        "https://sefactory.webflow.io",
        "http://localhost:1337",
        "http://localhost:3000",
        "https://sefactory.io",
        "https://www.sefactory.io",
      ],
    },
  },
  "strapi::query",
  "strapi::body",
  "strapi::session",
  "strapi::favicon",
  "strapi::public",
];
