'use strict';

/**
 *  info controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::info.info', ({ strapi }) => ({
    findSelf: async (ctx) => {
        const { user } = ctx.state;
        const applicant = await strapi.db.query("api::info.info").findOne({ where: { sef_id: user.sef_id } });
        ctx.send(applicant);
    }
}));
