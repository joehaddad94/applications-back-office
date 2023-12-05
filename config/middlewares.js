module.exports = [
  'strapi::errors',
  'strapi::security',
  'strapi::poweredBy',
  {
    name: 'strapi::cors',
    config: {
      enabled: true,
      headers: '*',
      origin: ['https://king-prawn-app-hul34.ondigitalocean.app/', 'https://sefactory.webflow.io', 'http://localhost:1337', 'https://sefactory.io', 'https://www.sefactory.io']
    }
  },
  'strapi::logger',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
