'use strict';

/**
 *  info controller
 */

const { createCoreController } = require('@strapi/strapi').factories;
const { encrypt, decrypt } = require("../../encryption");

module.exports = createCoreController('api::info.info', ({ strapi }) => ({
    findSelf: async (ctx) => {
        const { user } = ctx.state;
        const applicant = await strapi.db.query("api::info.info").findOne({ 
            where: { sef_id: user.sef_id },
            populate: ['user_id'],
        });

        let response = applicant;
            if (applicant.user_id) {
                response.user_id = { id: applicant.user_id.id };
            }

        ctx.body = response;
        //const applicantWithHashedId = applicant?.sef_id ? { ...applicant, sef_id: encrypt(applicant?.sef_id) } : { ...applicant };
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
    // async create(ctx) {
    //     try {
    //         ctx.request.body.data.sef_id = decrypt(ctx.request.body.data.sef_id);
    //         const response = await super.create(ctx);

    //         return response;
    //     } catch (err) {
    //         console.log(err);
    //     }
    // },
    async findByHashedId(ctx) {
        const {hashedId} = ctx.params
        const sef_id = decrypt(hashedId);

        const data = await strapi.db.query("api::info.info").findOne({
            where: { sef_id }
        })

        const dataWithHashedId = {
            ...data,
            sef_id: hashedId,
        }

        return dataWithHashedId;
    },
    async linkToUsers(ctx) {
        // try {
        //     const infos = await strapi.db.query('api::info.info').find();
        //     let updatedCounter = 0;

        //     for (const info of infos) {
        //         const user = await strapi.db.query('plugin::users-permissions.user').findOne({
        //             where: {sef_id: info.sef_id},
        //         });

        //         if (user) {
        //             await strapi.db.query('api::info.info').update({
        //                 where: { id: info.id },
        //                 data: { user: user.id },
        //             })
        //         }
        //         updatedCounter++;
        //         updatedUsers.push(user.email);
        //     }
        //     const message = `${updatedCounter} information entries linked to users.` + (updatedUsers.length > 0 ? ` Users updated: ${updatedUsers.join(', ')}.` : '');
        //     ctx.send({ message });
        // } catch (error) {
        //     console.error(error);
        //     ctx.throw(500, 'Internal server error');
        // }
        try {
            return "ok"
          } catch (err) {
            ctx.body = err;
          }
    }
}));
