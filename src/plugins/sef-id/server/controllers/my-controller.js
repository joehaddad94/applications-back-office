'use strict';

module.exports = ({ strapi }) => ({
  index(ctx) {
    ctx.body = strapi
      .plugin('sef-id')
      .service('myService')
      .getWelcomeMessage();
  },
});
