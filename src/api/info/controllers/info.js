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
          const { fromDate, toDate, programId } = ctx.request.body;
      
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
            const createdAtDateOnly = info.createdAt ? info.createdAt.split('T')[0] : null;

            let isDateValid = true;

            if (fromDate && toDate) {
                isDateValid = createdAtDateOnly >= fromDate && createdAtDateOnly <= toDate;
            } else if (fromDate) {
                isDateValid = createdAtDateOnly >= fromDate;
            } else if (toDate) {
                isDateValid = createdAtDateOnly <= toDate;
            }

            // let isProgramIdValid = false;
            //   // if (programId && info.applicationNew_id && info.applicationNew_id.length > 0 && info.applicationNew_id[0].program_id && info.applicationNew_id[0].program_id.id) {
            //     if (info.applicationNew_id && info.applicationNew_id.length > 0) {
            //       if (info.applicationNew_id[0].program_id && String(info.applicationNew_id[0].program_id.id) === String(programId)) {
            //         isProgramIdValid = true;
            //     }
            // }

            // return isDateValid && isProgramIdValid;
            return isDateValid;
        });

        infos = infos.flatMap(info => {
          if (info.applicationNew_id && info.applicationNew_id.length > 0) {
              return info.applicationNew_id.map(application => ({
                  sef_id: info.user_id.sef_id,
                  username: info.user_id.username,
                  email: info.user_id.email,
                  first_name: info.first_name,
                  middle_name: info.middle_name,
                  last_name: info.last_name,
                  mother_maiden_first: info.mother_maiden_first,
                  mother_maiden_last: info.mother_maiden_last,
                  gender: info.gender,
                  dob: info.dob,
                  mobile: info.mobile,
                  country_origin: info.country_origin,
                  country_residence: info.country_residence,
                  residency_status: info.residency_status,
                  district: info.district,
                  governate: info.governate,
                  marital_status: info.marital_status,
                  type_of_disability: info.type_of_disability,
                  disability: info.disability,
                  employment_situation: info.employment_situation,
                  which_social: info.which_social,
                  terms_conditions: info.terms_conditions,
                  degree_type: info.degree_type,
                  status: info.status,
                  institution: info.institution,
                  field_of_study: info.field_of_study,
                  major_title: info.major_title,
                  createdAt: info.createdAt,
                  program_id: application.program_id.id,
                  program_name: application.program_id.program_name,
                  abbreviation: application.program_id.abbreviation,
                  passed_screening: application.passed_screening,
                  passed_screening_date: application.passed_screening_date,
                  passed_exam: application.passed_exam,
                  passed_exam_date: application.passed_exam_date,
                  passed_interview_date: application.passed_interview_date,
                  passed_interview: application.passed_interview,
                  enrolled: application.enrolled,
                  remarks: application.remarks,
                  extras: application.extras
              }));
          } else {
              return {
                  sef_id: info.user_id.sef_id,
                  username: info.user_id.username,
                  email: info.user_id.email,
                  first_name: info.first_name,
                  middle_name: info.middle_name,
                  last_name: info.last_name,
                  mother_maiden_first: info.mother_maiden_first,
                  mother_maiden_last: info.mother_maiden_last,
                  gender: info.gender,
                  dob: info.dob,
                  mobile: info.mobile,
                  country_origin: info.country_origin,
                  country_residence: info.country_residence,
                  residency_status: info.residency_status,
                  district: info.district,
                  governate: info.governate,
                  marital_status: info.marital_status,
                  type_of_disability: info.type_of_disability,
                  disability: info.disability,
                  employment_situation: info.employment_situation,
                  which_social: info.which_social,
                  terms_conditions: info.terms_conditions,
                  degree_type: info.degree_type,
                  status: info.status,
                  institution: info.institution,
                  field_of_study: info.field_of_study,
                  major_title: info.major_title,
                  createdAt: info.createdAt,
                  program_name: "",
                  abbreviation: "",
                  passed_screening: "",
                  passed_screening_date: "",
                  passed_exam: "",
                  passed_exam_date: "",
                  passed_interview_date: "",
                  passed_interview: "",
                  enrolled: "",
                  remarks: "",
                  extras: ""
              };
          }
      }); 
      
      const filteredResults = infos.filter(info => String(info.program_id) === String(programId));

          ctx.body = filteredResults;
        } catch (error) {
          console.error(error);
          ctx.throw(500, 'Internal server error');
        }
      }
      
      
}));
