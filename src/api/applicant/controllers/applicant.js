'use strict';

/**
 *  applicant controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::applicant.applicant', ({ strapi }) => ({
    async create(ctx) {
        try {
            const response = await super.create(ctx);

            // find the user with same sef_id from info api and add the application id to the applications field
            const { sef_id } = response.data.attributes;
            const applicantInformation = await strapi.db.query("api::info.info").findOne({ where: { sef_id } })
            console.log(applicantInformation)
            await strapi.db.query("api::applicant.applicant").update({
                where: { sef_id }, data: {
                    information: applicantInformation.id
                }
            });

            return response;
        } catch (err) {
            console.log(err);
        }
    },
    findSelf: async (ctx) => {
        const { user } = ctx.state;
        const applicant = await strapi.db.query("api::applicant.applicant").findOne({
            where: { sef_id: user.sef_id },
            populate: { information: true }
        });
        ctx.send(applicant);
    }
}));
