'use strict';

/**
 *  info controller
 */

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
        try {
            const infos = await strapi.db.query('api::info.info').findMany({
                populate: ['user_id']
            });

            let updatedUsers = [];
            let infosWithoutUsers = [];
            let updatedCounter = 0;

        for (const info of infos) {
            const user = await strapi.db.query('plugin::users-permissions.user').findOne({
                where: { sef_id: info.sef_id },
            });

            if (user) {
                await strapi.db.query('api::info.info').update({
                    where: { id: info.id },
                    data: { user_id: user.id },
                });
                updatedUsers.push(user.email);
                updatedCounter++;
            } else {
                infosWithoutUsers.push({ infoId: info.id, sef_id: info.sef_id });
            }
        }

        const message = `${updatedCounter} information entries linked to users.` + 
                        (updatedUsers.length > 0 ? ` Users updated: ${updatedUsers.join(', ')}.` : '') +
                        (infosWithoutUsers.length > 0 ? ` No matching users for ${infosWithoutUsers.length} info entries.` : '');
        ctx.send({ message, infosWithoutUsers });
        } catch (error) {
            console.error(error);
            ctx.throw(500, 'Internal server error');
        }
       },
       async report(ctx) {
        try {
          const { fromDate, toDate } = ctx.request.body;
      
          // Fetch all infos with their related applicationNew data
          let infos = await strapi.db.query('api::info.info').findMany({
            populate: {
              user_id: true,
              applicationNew_id: {
                populate: {
                  program_id: true
                }
              }
            }
          });
      
          infos = infos.filter(info => {
            // Check if there are any related applications
            if (info.applicationNew_id && info.applicationNew_id.length) {
              // Return true if any application falls within the date range
              return info.applicationNew_id.some(application => {
                const createdAtDate = new Date(application.createdAt);
                return createdAtDate >= new Date(fromDate) && createdAtDate <= new Date(toDate);
              });
            } else {
              // Include the info record if it has no related applications
              return true;
            }
          });
      
          ctx.body = infos;
        } catch (error) {
          console.error(error);
          ctx.throw(500, 'Internal server error');
        }
      }
      
      
}));
