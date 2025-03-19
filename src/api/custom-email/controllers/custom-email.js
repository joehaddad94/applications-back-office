"use strict";

/**
 * A set of functions called "actions" for `custom-email`
 */

const sgMail = require("@sendgrid/mail");

module.exports = {
  send: async (ctx, next) => {
    try {
      const { from, to, subject, text, html } = ctx.request.body;

      if (!from || !to || !subject || !text || !html) {
        throw new Error("All fields are required");
      }

      const allowedEmails = [
        "info@sefactory.io",
        "hr@sefactory.io",
        "tech@sefactory.io",
        "charbeld@sefactory.io",
        "joe@sefactory.io",
        "hire@sefactory.io",
        "microcamps@sefactory.io",
        "lama@sefactory.io",
        "rhr@sefactory.io",
      ];

      if (!allowedEmails.includes(to))
        throw new Error("You are not allowed to send email to this address");

      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      const msg = {
        from,
        to,
        subject,
        text,
        html,
      };
      await sgMail.send(msg);
      ctx.send({ sucess: true });
      console.log("Email sent successfully");
    } catch (err) {
      ctx.body = err;
    }
  },
};
