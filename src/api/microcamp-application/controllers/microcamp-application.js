'use strict';

/**
 * microcamp-application controller
 */

const { createCoreController } = require('@strapi/strapi').factories;
const axios = require('axios');

module.exports = createCoreController('api::microcamp-application.microcamp-application', ({strapi})=> ({
    // async create(ctx){
    //     const {data} = ctx.request.body;
    //     const microcampSlug = data.microcamp;

    //     const microcampEntry = await strapi.db.query("api::microcamp.microcamp").findOne({
    //         where: {code: microcampSlug}
    //     });

    //     if(!microcampEntry) return ctx.badRequest("Microcamp not found");
        
    //     data.microcamp = microcampEntry.id;
        
    //     const response = await super.create(ctx);

    //     return response;
    // }
    async create(ctx) {
        const { data } = ctx.request.body;
        const recaptchaToken = data.recaptcha_token;
    
        if (!recaptchaToken) {
          return ctx.badRequest('Missing reCAPTCHA token');
        }
    
        try {
          const verificationURL = `https://www.google.com/recaptcha/api/siteverify`;
          const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    
          const { data: verificationResponse } = await axios.post(
            verificationURL,
            new URLSearchParams({
              secret: secretKey,
              response: recaptchaToken,
            })
          );
    
          if (!verificationResponse.success) {
            return ctx.badRequest('Failed reCAPTCHA verification');
          }
    
        } catch (error) {
          console.error('reCAPTCHA verification error:', error?.response?.data || error);
          return ctx.badRequest('Error verifying reCAPTCHA');
        }
    
        const microcampSlug = data.microcamp;
        const microcampEntry = await strapi.db.query("api::microcamp.microcamp").findOne({
          where: { code: microcampSlug }
        });
    
        if (!microcampEntry) return ctx.badRequest("Microcamp not found");
    
        data.microcamp = microcampEntry.id;
    
        const response = await super.create(ctx);
        return response;
      }
}));
