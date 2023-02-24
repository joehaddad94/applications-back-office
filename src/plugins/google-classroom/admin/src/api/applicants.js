import { request } from '@strapi/helper-plugin';

export const applicantsRequests = {
  getNonInvitedApplicants: async (courseId) => {
    const reponse = await request(`/google-classroom/nonInvitedApplicants/${courseId}`, {
      method: 'GET',
    });
    return reponse;
  },

  updateInvitedApplicantStatus: async (sefId, newCourses) => {
    console.log("from api", sefId, newCourses);
    const reponse = await request(`/google-classroom/updateInvitedApplicantStatus/${sefId}`, {
      method: 'PUT',
      body: {
        invited_courses: newCourses,
      },
    });
    return reponse;
  }
}
