'use strict';

/**
 * A set of functions called "actions" for `custom-email`
 */

const sgMail = require('@sendgrid/mail')


module.exports = {
  send: async (ctx, next) => {


    try {
      const { to, subject, text, html } = ctx.request.body;
      sgMail.setApiKey(process.env.SENDGRID_API_KEY)
      const msg = {
        from: 'info@sefactory.io',
        to,
        subject,
        text,
        html,
      }
      await sgMail.send(msg)
      ctx.body = 'ok';
    } catch (err) {
      ctx.body = err;
    }
  }
};
