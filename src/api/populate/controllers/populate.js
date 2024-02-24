'use strict';

const fetch = require('node-fetch');
const customData = require('../customData');

module.exports = {
  populate: async (ctx, next) => {
    try {
      const response = await fetch('https://restcountries.com/v3.1/all');

      if (!response.ok) {
        throw new Error('Failed to fetch countries');
      }

      const countries = await response.json();
  
      const countryNames = countries.map(country => country.name.common).sort();
      const sortedGovernates = customData.governate.sort();
      const sortedDistricts = customData.district.sort();

      ctx.body = {
        countries: countryNames,
        governates: sortedGovernates,
        districts: sortedDistricts,
      };
    } catch (err) {
      console.error(err);
      ctx.body = { error: err.message };
    }
  }
};
