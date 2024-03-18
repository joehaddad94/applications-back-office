module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/applications-email',
      handler: 'applications-email.send',
    },
  ],
};
