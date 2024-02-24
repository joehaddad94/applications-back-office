'use strict';

/**
 * application-new controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::application-new.application-new', ({ strapi }) => ({
  async findself(ctx, next) {
    // try {
    //   const user = ctx.state.user;

    //   if (!user) {
    //     return ctx.unauthorized('You must be logged in to perform this action');
    //   }

    //   const applicationsNew = await strapi.db.query('api::application-new.application-new').findMany({
    //     where: { user_id: user.id },
    //     populate: '*',
    //   });

    //   ctx.body = applicationsNew;
    // } catch (error) {
    //   console.error('Error fetching user-specific application-new records:', error);
    //   ctx.badRequest('An error occurred while fetching records.');
    // }
    try {
      ctx.body = 'ok';
    } catch (err) {
      ctx.body = err;
    }
  },
  test: async (ctx, next) => {
    try {
      ctx.body = 'ok';
    } catch (err) {
      ctx.body = err;
    }
  }
}));
