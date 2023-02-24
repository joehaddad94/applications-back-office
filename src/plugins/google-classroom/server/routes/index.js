module.exports = [
  {
    method: 'GET',
    path: '/',
    handler: 'myController.index',
    config: {
      policies: [],
    },
  },
  {
    method: 'GET',
    path: '/nonInvitedApplicants/:courseId',
    handler: 'applicantsController.nonInvitedApplicants',
    config: {
      policies: [],
    },
  },
  {
    method: 'PUT',
    path: '/updateInvitedApplicantStatus/:sefId',
    handler: 'applicantsController.updateInvitedApplicantStatus',
    config: {
      policies: [],
    },
  },
];
