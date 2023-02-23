module.exports = ({ strapi }) => ({
  getWelcomeMessage() {
    return 'Welcome to Strapi 🚀';
  },

  getNonInvitedApplicants: async (ctx) => {
    const applicants = await strapi.db.query("api::applicant.applicant").findMany({
      where: {
        $and: [{ application_accepted: true }, { invited_to_GC: false }]
      },
      populate: { information: true }
    });
    return applicants;
  },

  updateInvitedApplicantStatus: async (sefId) => {
    const applicant = await strapi.db.query("api::applicant.applicant").update({
      where: { sef_id: sefId },
      data: { invited_to_GC: true }
    });
    return applicant;
  }
});