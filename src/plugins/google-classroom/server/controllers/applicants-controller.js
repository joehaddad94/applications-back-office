'use strict';

module.exports = ({ strapi }) => ({
  index(ctx) {
    ctx.body = strapi
      .plugin('google-classroom')
      .service('applicantServices')
      .getWelcomeMessage();
  },

  nonInvitedApplicants(ctx) {
    return strapi
      .plugin('google-classroom')
      .service('applicantsServices')
      .getNonInvitedApplicants(ctx.params.courseId);
  },

  updateInvitedApplicantStatus(ctx) {
    console.log("from controller", ctx.params, ctx.request.body);
    return strapi
      .plugin('google-classroom')
      .service('applicantsServices')
      .updateInvitedApplicantStatus(ctx.params.sefId, ctx.request.body.invited_courses);
  }
});
