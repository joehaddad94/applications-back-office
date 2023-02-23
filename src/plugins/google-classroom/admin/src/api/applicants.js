import { request } from '@strapi/helper-plugin';

export const applicantsRequests = {
  getNonInvitedApplicants: async () => {
    const reponse = await request('/google-classroom/nonInvitedApplicants', {
      method: 'GET',
    });
    return reponse;
  },

  updateInvitedApplicantStatus: async (sefId) => {
    const reponse = await request(`/google-classroom/updateInvitedApplicantStatus/${sefId}`, {
      method: 'PUT',
    });
    return reponse;
  }
}
