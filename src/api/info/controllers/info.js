'use strict';

/**
 *  info controller
 */

const { createCoreController } = require('@strapi/strapi').factories;
const { encrypt, decrypt } = require("../../encryption");

module.exports = createCoreController('api::info.info', ({ strapi }) => ({
    findSelf: async (ctx) => {
        const { user } = ctx.state;
        const applicant = await strapi.db.query("api::info.info").findOne({ where: { sef_id: user.sef_id } });
        const applicantWithHashedId = applicant?.sef_id ? { ...applicant, sef_id: encrypt(applicant?.sef_id) } : { ...applicant };
        ctx.send({ ...applicant, sef_id: encrypt(applicant?.sef_id) });
    },
    async find(ctx, next) {
        // destructure to get `data` and `meta` which strapi returns by default
        const { data, meta } = await super.find(ctx)

        const dataWithHashedIds = data.map((item) => {
            return {
                id: item.id,
                attributes: {
                    ...item.attributes,
                    sef_id: encrypt(item.attributes.sef_id),
                }
            }
        })
        // perform any other custom action
        return { data: dataWithHashedIds, meta }
    },
    async create(ctx) {
        try {
            ctx.request.body.data.sef_id = decrypt(ctx.request.body.data.sef_id);
            const response = await super.create(ctx);

            return response;
        } catch (err) {
            console.log(err);
        }
    }
}));
