'use strict';

/**
 * application-new controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::application-new.application-new', ({ strapi }) => ({
  // async create(ctx) {
  //   try {
  //     const user_id = ctx.state.user.id;

  //     const { information_id, program_id } = ctx.request.body.data;

  //     const response = await strapi.entityService.create('api::application-new.application-new', {
  //       data: {
  //         user: user_id,
  //         information: information_id, 
  //         program: program_id, 
  //       },
  //       populate: ['information', 'program'],
  //     });

  //     return response;
  //   } catch (error) {
  //     console.error('Error creating new application:', error);
  //     ctx.throw(500, 'Internal Server Error');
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
