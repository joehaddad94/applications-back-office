module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/custom-email',
      handler: 'custom-email.send',
    },
  ],
};
