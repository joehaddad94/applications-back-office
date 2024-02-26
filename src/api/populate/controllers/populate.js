'use strict';

const fetch = require('node-fetch');
const customData = require('../customData');

module.exports = {
  populate: async (ctx, next) => {
    const user = ctx.state.user;
    console.log('user', user)
    if (user) {
        try {
          const response = await fetch('https://restcountries.com/v3.1/all');
    
          if (!response.ok) {
            throw new Error('Failed to fetch countries');
          }
    
          const countries = await response.json();
      
          const countryNames = countries.map(country => country.name.common).sort();
          const sortedGovernates = customData.governate.sort();
          const sortedDistricts = customData.district.sort();
          const casa = customData.casa;
          const fieldOfStudy = customData.fieldOfStudy.sort();
          const institution = customData.institution.sort();
    
          return ctx.body = {
            countries: countryNames,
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
