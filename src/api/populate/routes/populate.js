module.exports = {
  routes: [
    {
     method: 'GET',
     path: '/populate',
     handler: 'populate.populate',
     config: {
       policies: [],
       middlewares: [],
     },
    },
  ],
};
