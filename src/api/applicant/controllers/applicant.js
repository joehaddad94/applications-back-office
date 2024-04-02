'use strict';
const { encrypt, decrypt } = require("../../encryption");


/**
 *  applicant controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::applicant.applicant', ({ strapi }) => ({
    async create(ctx) {
        try {
            ctx.request.body.data.sef_id = decrypt(ctx.request.body.data.sef_id);
            const response = await super.create(ctx);

            const { sef_id } = response.data.attributes;
            const applicantInformation = await strapi.db.query("api::info.info").findOne({ where: { sef_id } })
            await strapi.db.query("api::applicant.applicant").update({
                where: { sef_id, form_type: ctx.request.body.data.form_type },
                data: {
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
        ctx.send({
            ...applicant,
            sef_id: encrypt(applicant.sef_id),
            information: { ...applicant.information, sef_id: encrypt(applicant.information.sef_id) }
        });
    },
    findAll: async (ctx) => {
        const applications = await strapi.db.query("api::applicant.applicant").findMany({
            populate: ['information']
        })

        ctx.send (applications);
    }
}));
