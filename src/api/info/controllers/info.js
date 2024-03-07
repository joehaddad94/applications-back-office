'use strict';

/**
 *  info controller
 */
// const utils = require("@strapi/utils");
// const { sanitize, yup, validateYupSchema } = utils;
// const { ApplicationError, ValidationError } = utils.errors;

// const validateContactInfoBody = (params) => {
//     const contactInfoSchema = yup.object({
//         user_id: yup.number().required(),
//         sef_id: yup.string().required(),
//         first_name: yup.string().required(),
//         middle_name: yup.string().required(),
//         last_name: yup.string().required(),
//         mother_maiden_first: yup.string().required(),
//         mother_maiden_last: yup.string().required(),
//         gender: yup.string().required(),
//         dob: yup.date().required(),
//         email: yup.string().email().required(),
//         mobile: yup.number().required(),
//         country_origin: yup.string().required(),
//         country_residence: yup.string().required(),
//         residency_status: yup.string().required(),
//         marital_status: yup.string().required(),
//         employment_situation: yup.string().required(),
//         disability: yup.string().required(),
//         governate: yup.string().required(),
//         district: yup.string().required(),
//         degree_type: yup.string().required(),
//         status: yup.string().required(),
//         institution: yup.string().required(),
//         field_of_study: yup.string().required(),
//         major_title: yup.string().required(),
//         which_social: yup.string().required(),
//         terms_condition: yup.boolean(),
//     });
//     return validateYupSchema(contactInfoSchema)(params);
//   };

const { createCoreController } = require('@strapi/strapi').factories;
const { encrypt, decrypt } = require("../../encryption");

module.exports = createCoreController('api::info.info', ({ strapi }) => ({
    findSelf: async (ctx) => {
        const { user } = ctx.state;
        const contactInfo = await strapi.db.query("api::info.info").findOne({ 
            where: { sef_id: user.sef_id },
        });

        ctx.body = contactInfo || {};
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
    //         const params = ctx.request.body;

    //         await validateContactInfoBody(params);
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
