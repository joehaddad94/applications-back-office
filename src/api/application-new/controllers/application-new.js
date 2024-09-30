"use strict";

/**
 * application-new controller
 */

const { createCoreController } = require("@strapi/strapi").factories;

module.exports = createCoreController(
  "api::application-new.application-new",
  ({ strapi }) => ({
    async findSelf(ctx, next) {
      try {
        const user = ctx.state.user;

        if (!user) {
          return ctx.unauthorized(
            "You must be logged in to perform this action"
          );
        }

        const applicationsNew = await strapi.db
          .query("api::application-new.application-new")
          .findMany({
            where: { user_id: user.id },
            populate: ["program_id"],
          });

        ctx.body = applicationsNew;
      } catch (error) {
        console.error(error);
        ctx.badRequest("An error occurred while fetching records.");
      }
    },
    // async apply(ctx, next) {
    //   try {
    //     const response = await super.create(ctx);

    //     const { information_id } = ctx.request.body.data;

    //     if (!information_id) {
    //       throw new Error("information_id is missing from the request body");
    //     }

    //     const info = await strapi.db.query("api::info.info").findOne({
    //       where: {
    //         id: information_id,
    //       },
    //       populate: ["user_id"],
    //     });

    //     if (!info || !info.user_id) {
    //       throw new Error(
    //         `No valid info found for the provided information_id: ${information_id}`
    //       );
    //     }

    //     let is_eligible;
    //     let eligibilityReason = "Eligibility check failed or an error occurred";

    //     try {
    //       const eligibility = await strapi
    //         .service("api::application-new.application-new")
    //         .checkIseligible(info);

    //       console.log("eligibility", eligibility);

    //       is_eligible = eligibility.eligible;
    //       if (!eligibility.eligible) {
    //         eligibilityReason = eligibility.reason;
    //       }
    //     } catch (eligibilityError) {
    //       console.error("Error in eligibility check:", eligibilityError);
    //     }

    //     await strapi.db.query("api::application-new.application-new").update({
    //       where: {
    //         id: response.data.id,
    //       },
    //       data: {
    //         user_id: info.user_id.id,
    //         is_eligible,
    //       },
    //     });

    //     // ctx.body = response;

    //     ctx.body = {
    //       ...response,
    //       is_eligible,
    //       eligibilityReason,
    //     };
    //   } catch (error) {
    //     console.error("Error in apply method:", error);
    //     ctx.status = 500;
    //     ctx.body = {
    //       message: "An error occurred during the operation.",
    //       details: error.message,
    //     };
    //   }
    // },
    async apply(ctx, next) {
      try {
        const { information_id, program_id } = ctx.request.body.data;

        if (!information_id) {
          throw new Error("information_id is missing from the request body");
        }

        const info = await strapi.db.query("api::info.info").findOne({
          where: {
            id: information_id,
          },
          populate: ["user_id"],
        });

        if (!info || !info.user_id) {
          throw new Error(
            `No valid info found for the provided information_id: ${information_id}`
          );
        }

        let is_eligible = null;
        let eligibilityReason = "Eligibility check failed or an error occurred";

        try {
          console.log("entered");
          const eligibility = await strapi
            .service("api::application-new.application-new")
            .checkIsEligible(info);

          console.log("eligibility", eligibility);

          is_eligible = eligibility.eligible;
          if (!eligibility.eligible) {
            eligibilityReason = eligibility.reason;
          }
        } catch (eligibilityError) {
          console.error("Error in eligibility check:", eligibilityError);
        }

        // Get next cycle id based on application date
        const applicationDate = new Date(); // Replace with actual application date
        const nextCycleId = await strapi
          .service("api::application-new.application-new")
          .getNextCycleId(applicationDate, program_id);
        console.log("🚀 ~ apply ~ nextCycleId-apply:", nextCycleId);

        const createData = {
          ...ctx.request.body.data,
          user_id: info.user_id.id,
          is_eligible: is_eligible,
          cycle_id: nextCycleId,
        };

        ctx.request.body.data = createData;

        const response = await super.create(ctx);

        ctx.body = response;
      } catch (error) {
        console.error("Error in apply method:", error);
        ctx.status = 500;
        ctx.body = {
          message: "An error occurred during the operation.",
          details: error.message,
        };
      }
    },

    async report(ctx, next) {
      try {
        const { fromDate, toDate, programId } = ctx.request.body;

        let applications = await strapi.db
          .query("api::application-new.application-new")
          .findMany({
            populate: {
              user_id: true,
              information_id: true,
              program_id: true,
            },
          });

        applications = applications.filter((app) => {
          const createdAtDateOnly = app.createdAt
            ? app.createdAt.split("T")[0]
            : null;

          let isDateValid = true;
          if (fromDate && toDate) {
            isDateValid =
              createdAtDateOnly >= fromDate && createdAtDateOnly <= toDate;
          } else if (fromDate) {
            isDateValid = createdAtDateOnly >= fromDate;
          } else if (toDate) {
            isDateValid = createdAtDateOnly <= toDate;
          }

          let isProgramIdValid = !programId;
          if (programId && app.program_id && app.program_id.id) {
            isProgramIdValid = String(app.program_id.id) === String(programId);
          }

          return isDateValid && isProgramIdValid;
        });

        applications = applications.map((app) => ({
          sef_id: app.user_id.sef_id,
          username: app.user_id.username,
          email: app.user_id.email,
          first_name: app.information_id.first_name,
          middle_name: app.information_id.middle_name,
          last_name: app.information_id.last_name,
          mother_maiden_first: app.information_id.mother_maiden_first,
          mother_maiden_last: app.information_id.mother_maiden_last,
          gender: app.information_id.gender,
          dob: app.information_id.dob,
          email: app.information_id.email,
          mobile: app.information_id.mobile,
          country_origin: app.information_id.country_origin,
          country_residence: app.information_id.country_residence,
          residency_status: app.information_id.residency_status,
          district: app.information_id.district,
          governate: app.information_id.governate,
          marital_status: app.information_id.marital_status,
          type_of_disability: app.information_id.type_of_disability,
          disability: app.information_id.disability,
          employment_situation: app.information_id.employment_situation,
          which_social: app.information_id.which_social,
          terms_conditions: app.information_id.terms_conditions,
          degree_type: app.information_id.degree_type,
          status: app.information_id.status,
          institution: app.information_id.institution,
          field_of_study: app.information_id.field_of_study,
          major_title: app.information_id.major_title,
          createdAt: app.information_id.createdAt,
          program_name: app.program_id.program_name,
          abbreviation: app.program_id.abbreviation,
          passed_screening: app.passed_screening,
          createdAt: app.createdAt,
          passed_screening_date: app.passed_screening_date,
          passed_exam: app.passed_exam,
          passed_exam_date: app.passed_exam_date,
          passed_interview_date: app.passed_interview_date,
          passed_interview: app.passed_interview,
          enrolled: app.enrolled,
          remarks: app.remarks,
          extras: app.extras,
        }));

        ctx.body = applications;
      } catch (error) {
        console.error(error);
        ctx.throw(500, "Internal server error");
      }
    },
  })
);
