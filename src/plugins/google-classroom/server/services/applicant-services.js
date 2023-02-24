module.exports = ({ strapi }) => ({
  getWelcomeMessage() {
    return 'Welcome to Strapi 🚀';
  },

  getNonInvitedApplicants: async (courseId) => {
    const applicants = await strapi.db.query("api::applicant.applicant").findMany({
      where: {
        $and: [{ application_accepted: true }, { status: null }]
      },
      populate: { information: true }
    });
    const nonInvitedApplicants = applicants.filter(applicant => applicant.invited_courses === null || !applicant.invited_courses?.split(",")?.includes(courseId));
    return nonInvitedApplicants;
  },

  updateInvitedApplicantStatus: async (sefId, newCourses) => {
    console.log("from service", sefId, newCourses);
    const applicant = await strapi.db.query("api::applicant.applicant").update({
      where: { sef_id: sefId },
      data: { invited_courses: newCourses }
    });
    return applicant;
  }
});