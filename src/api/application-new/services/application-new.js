"use strict";

/**
 * application-new service
 */

const { createCoreService } = require("@strapi/strapi").factories;

module.exports = createCoreService(
  "api::application-new.application-new",
  ({ strapi }) => ({
    async checkIsElligible(info) {
      try {
        const { country_residence, dob, status } = info;

        if (country_residence !== "Lebanon") {
          return {
            eligible: false,
            reason: "Applicant is not residing in Lebanon",
          };
        }

        const currentDate = new Date();
        const birthDate = new Date(dob);
        const age = currentDate.getFullYear() - birthDate.getFullYear();
        const monthDiff = currentDate.getMonth() - birthDate.getMonth();

        if (
          monthDiff < 0 ||
          (monthDiff === 0 && currentDate.getDate() < birthDate.getDate())
        ) {
          age--;
        }

        if (age < 18) {
          return { eligible: false, reason: "Applicant is under 18 years old" };
        }

        const validStatuses = [
          "Completed",
          "1 Semester Left",
          "2 Semesters Left",
        ];
        if (!validStatuses.includes(status)) {
          return {
            eligible: false,
            reason: "Applicant has more than 2 semesters left",
          };
        }

        return { eligible: true };
      } catch (error) {
        console.error("Error in checkIsElligible:", error);
        throw new Error("Error checking eligibility");
      }
    },
  })
);
