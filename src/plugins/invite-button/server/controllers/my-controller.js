'use strict';

module.exports = ({ strapi }) => ({
  index(ctx) {
    ctx.body = strapi
      .plugin('invite-button')
      .service('myService')
      .getWelcomeMessage();
  },
});
