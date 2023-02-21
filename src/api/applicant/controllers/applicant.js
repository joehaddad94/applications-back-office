'use strict';

/**
 *  applicant controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::applicant.applicant', ({ strapi }) => ({
    findSelf: async (ctx) => {
        const { user } = ctx.state;
        const applicant = await strapi.db.query("api::applicant.applicant").findOne({
            where: { sef_id: user.sef_id },
            populate: { information: true }
        });
        ctx.send(applicant);
    }
}));
