"use strict";

/**
 * application-new service
 */

const { createCoreService } = require("@strapi/strapi").factories;

module.exports = createCoreService(
  "api::application-new.application-new",
  ({ strapi }) => ({
    async checkIsEligible(info) {
      try {
        console.log("ENTERED");
        const { country_residence, dob, status } = info;

        let eligibilityResult = { eligible: true };

        if (country_residence !== "Lebanon") {
          console.log(
            "🚀 ~ checkIsEligible ~ country_residence:",
            country_residence
          );
          eligibilityResult = {
            eligible: false,
            reason: "Applicant is not residing in Lebanon",
          };
        } else {
          console.log("country residence okay");

          const currentDate = new Date();
          const birthDate = new Date(dob);
          let age = currentDate.getFullYear() - birthDate.getFullYear();
          const monthDiff = currentDate.getMonth() - birthDate.getMonth();

          if (
            monthDiff < 0 ||
            (monthDiff === 0 && currentDate.getDate() < birthDate.getDate())
          ) {
            age--;
          }

          if (age < 18) {
            eligibilityResult = {
              eligible: false,
              reason: "Applicant is under 18 years old",
            };
          } else {
            console.log("age okay");

            const validStatuses = [
              "Completed",
              "1 Semester Left",
              "2 Semesters Left",
              "Studies On Hold",
            ];
            if (!validStatuses.includes(status)) {
              eligibilityResult = {
                eligible: false,
                reason: "Applicant has more than 2 semesters left",
              };
            } else {
              console.log("🚀 ~ checkIsElligible ~ status:", status);
              console.log("status ok");
            }
          }
        }

        return eligibilityResult;
      } catch (error) {
        console.error("Error in checkIsElligible:", error);
        throw new Error("Error checking eligibility");
      }
    },
    async getNextCycleId(applicationDate, programId) {
      console.log("🚀 ~ getNextCycleId ~ programId:", programId);
      const cycles = await strapi.query("api::cycle.cycle").findMany({
        populate: { program: true },
      });
      console.log("🚀 ~ cycles ~ cycles:", cycles);

      const filteredCycles = cycles.filter(
        (cycle) => cycle.program.id === programId
      );

      if (filteredCycles.length === 0) {
        console.log("No cycles found for the given programId");
        return null;
      }

      // Sort by full date (year, month, day)
      filteredCycles.sort((a, b) => {
        const dateA = new Date(a.from_date);
        const dateB = new Date(b.from_date);
        return dateA.getTime() - dateB.getTime();
      });
      console.log("🚀 ~ getNextCycleId ~ filteredCycles:", filteredCycles);

      let currentIndex = -1;

      for (let i = 0; i < cycles.length; i++) {
        const cycle = filteredCycles[i];
        console.log("🚀 ~ getNextCycleId ~ cycle:", cycle);
        const fromDate = new Date(cycle.from_date);
        console.log("🚀 ~ getNextCycleId ~ fromDate:", fromDate);
        const toDate = new Date(cycle.to_date);
        console.log("🚀 ~ getNextCycleId ~ toDate:", toDate);
        const applicationDateTime = new Date(applicationDate);
        console.log(
          "🚀 ~ getNextCycleId ~ applicationDateTime:",
          applicationDateTime
        );

        if (applicationDateTime >= fromDate && applicationDateTime <= toDate) {
          console.log(`ApplicationDate falls within cycle ${cycle.id}`);
          currentIndex = i;
          break;
        }
      }

      const nextCycleId =
        currentIndex !== -1 && currentIndex + 1 < filteredCycles.length
          ? filteredCycles[currentIndex + 1].id
          : null;

      console.log("🚀 ~ getNextCycleId ~ nextCycleId:", nextCycleId);
      return nextCycleId;
    },
  })
);
