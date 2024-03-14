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
  },
  async report(ctx, next) {
    try {
        const { fromDate, toDate, programId } = ctx.request.body;

        // Fetch all applications along with related data
        let applications = await strapi.db.query('api::application-new.application-new').findMany({
            populate: {
                user_id: true,
                information_id: true,
                program_id: true,
            }
        });

      //   if (fromDate || toDate) {
      //     applications = applications.filter(app => {
      //         const createdAtDateOnly = app.createdAt.split('T')[0];
      //         if (fromDate && toDate) {
      //             return createdAtDateOnly >= fromDate && createdAtDateOnly <= toDate;
      //         }
              
      //         if (fromDate) {
      //             return createdAtDateOnly >= fromDate;
      //         }
              
      //         if (toDate) {
      //             return createdAtDateOnly <= toDate;
      //         }
      //     });
      // }

      // Apply filters based on provided criteria
      applications = applications.filter(app => {
        // Extracting the date part only from the createdAt timestamp
        const createdAtDateOnly = app.createdAt ? app.createdAt.split('T')[0] : null; // Gets 'YYYY-MM-DD' or null

        // Date filtering logic
        let isDateValid = true;
        if (fromDate && toDate) {
            isDateValid = createdAtDateOnly >= fromDate && createdAtDateOnly <= toDate;
        } else if (fromDate) {
            isDateValid = createdAtDateOnly >= fromDate;
        } else if (toDate) {
            isDateValid = createdAtDateOnly <= toDate;
        }

        // Program ID filtering logic
        let isProgramIdValid = !programId;  // Assume valid if no programId provided
        if (programId && app.program_id && app.program_id.id) {
            isProgramIdValid = String(app.program_id.id) === String(programId);
        }

        return isDateValid && isProgramIdValid;
    });

        ctx.body = applications;
    } catch (error) {
        console.error(error);
        ctx.throw(500, 'Internal server error');
    }
}
}));
