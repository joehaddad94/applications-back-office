module.exports = [
  'strapi::errors',
  'strapi::security',
  'strapi::poweredBy',
  {
    name: 'strapi::cors',
    config: {
      enabled: true,
      headers: '*',
      origin: ['https://orca-app-5od9j.ondigitalocean.app', 'https://sefactory.webflow.io', 'http://localhost:1337', 'https://nours-stunning-site-f27ba1.webflow.io', 'http://localhost:8000' , 'https://sefactory.io']
    }
  },
  'strapi::logger',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
