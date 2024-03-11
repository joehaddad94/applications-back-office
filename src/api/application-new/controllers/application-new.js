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
  },
  async apply(ctx, next) {
    try {
      const response = await super.create(ctx);

      const { information_id } = ctx.request.body.data;
  
      if (!information_id) {
        throw new Error("information_id is missing from the request body");
      }
  
      const info = await strapi.db.query("api::info.info").findOne({
        where: {
          id: information_id
        },
        populate: ['user_id']
      });
  
      if (!info || !info.user_id) {
        throw new Error(`No valid info found for the provided information_id: ${information_id}`);
      }
  
      await strapi.db.query('api::application-new.application-new').update({
        where: {
          id: response.data.id
        },
        data: {
          user_id: info.user_id.id,
        }
      });

      ctx.body = response;
  
    } catch (error) {
      console.error("Error in apply method:", error);
      ctx.status = 500;
      ctx.body = { message: "An error occurred during the operation.", details: error.message };
    }
  }
  
}));
