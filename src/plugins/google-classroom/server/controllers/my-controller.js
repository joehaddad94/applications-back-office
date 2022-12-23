'use strict';

module.exports = ({ strapi }) => ({
  index(ctx) {
    ctx.body = strapi
      .plugin('google-classroom')
      .service('myService')
      .getWelcomeMessage();
  },
});
