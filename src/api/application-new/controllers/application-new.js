'use strict';

/**
 * application-new controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::application-new.application-new', ({ strapi }) => ({
  // async create(ctx) {
  //   try {
  //     const program_id = ctx.request.body.data;
  //     console.log("🚀 ~ create ~ program_id:", program_id);
    
  //     const response = await super.create(ctx);
      
  //     return response;
  //   } catch (error) {
  //     console.error(error);
  //     ctx.body = error.message;
  //     ctx.status = error.status || 500;
  //   }
  // },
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
