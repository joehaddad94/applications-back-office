'use strict';

const { to } = require("@strapi/helper-plugin");

/**
 * A set of functions called "actions" for `reports`
 */

module.exports = {
  filterUsers: async (ctx, next) => {
    try {
      const { fromDate, toDate } = ctx.request.body;

      let users = await strapi.db.query('plugin::users-permissions.user').findMany();

      users = users.filter(user => {
        const createdAtDateOnly = user.createdAt ? user.createdAt.split('T')[0] : null;

        let isDateValid = true;

        if (fromDate && toDate) {
          isDateValid = createdAtDateOnly >= fromDate && createdAtDateOnly<= toDate;
        } else if (fromDate) {
          isDateValid = createdAtDateOnly >= fromDate;
        } else if (toDate) {
          isDateValid = createdAtDateOnly <= toDate;
        }
        return isDateValid;
      });

      users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      const filteredUsers = users.map(user => ({
        sef_id: user.sef_id,
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        createdAt: user.createdAt
      }));
      
      ctx.body = filteredUsers;
    } catch (err) {
      ctx.body = err;
    }
  }
};
