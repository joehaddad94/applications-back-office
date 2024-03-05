'use strict';

const sgMail = require('@sendgrid/mail');
const getEmailTemplate = require('../email-template');

module.exports = {
  send: async (ctx) => {

    const user = ctx.state.user;
    
    if (user) {
      try {
        const { program_id, email } = ctx.request.body;

        const programMap = {
          '1': 'FSW',
          '2': 'FSD',
          '3': 'FCS',
          '4': 'UIX',
        };

        if (!program_id || !email) {
          return ctx.throw(400, "All fields are required");
        }

        const programAbbreviation = programMap[program_id];
        if (!programAbbreviation) {
          return ctx.throw(400, "Invalid program ID");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        const emailContent = getEmailTemplate(programAbbreviation);

        const msg = {
          to: email,
          from: 'tech@sefactory.io',
          subject: 'SE Factory Tech Department',
          text: `We have successfully received your ${programAbbreviation} application.`,
          html: emailContent,
        };

        await sgMail.send(msg);
        ctx.send({ success: true, message: 'Email sent successfully' });
      } catch (err) {
        console.error('Failed to send email', err);
        return ctx.throw(500, 'Internal Server Error');
      }
    } else {
      return ctx.unauthorized(`You're not authorized`);
    }
  }
};
