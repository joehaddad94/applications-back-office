'use strict';

const fetch = require('node-fetch');
const customData = require('../customData');

module.exports = {
  populate: async (ctx, next) => {
    const user = ctx.state.user;
    
    if (user) {
        try {
          
          const countries = customData.countries;
          const sortedGovernates = customData.governate.sort();
          const sortedDistricts = customData.district.sort();
          const casa = customData.casa;
          const fieldOfStudy = customData.fieldOfStudy.sort();
          const institution = customData.institution.sort();
    
          return ctx.body = {
            countries: countries,
            governate: sortedGovernates,
            district: sortedDistricts,
            casa: casa,
            fieldOfStudy: fieldOfStudy,
            institution: institution,
          };
        } catch (err) {
          console.error(err);
          return ctx.body = { error: err.message };
        }
      }
       return ctx.unauthorized(`You're not authorized`);
    }
};
