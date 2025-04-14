module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/custom-email',
      handler: 'custom-email.send',
    },
    {
      method:'POST',
      path:'/custom-email/send-template',
      handler: 'custom-email.sendTemplateEmail'
    }
  ],
};
