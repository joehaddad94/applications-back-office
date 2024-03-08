'use strict';

/**
 * application-new controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::application-new.application-new', ({ strapi }) => ({
  async findSelf(ctx, next) {
    try {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized('You must be logged in to perform this action');
      }

      const applicationsNew = await strapi.db.query('api::application-new.application-new').findMany({
        where: { user_id: user.id },
        populate: ['program_id'],
      });

      ctx.body = applicationsNew;
    } catch (error) {
      console.error(error);
      ctx.badRequest('An error occurred while fetching records.');
    }
  }
}));
