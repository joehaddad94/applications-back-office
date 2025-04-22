"use strict";

/**
 * A set of functions called "actions" for `custom-email`
 */

const sgMail = require("@sendgrid/mail");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");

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
  sendTemplateEmail: async (ctx) => {
    try {
      const { to, microcamp } = ctx.request.body;
      console.log("🚀 ~ sendTemplateEmail: ~ microcamp:", microcamp)

      if (!to) {
        throw new Error("Recipient email (to) is required");
      }

      if (microcamp) {
        console.log('Entered microcamp')
      const microcampEntry = await strapi.db.query("api::microcamp.microcamp").findOne({
        where: { code: microcamp }
      });
      console.log("🚀 ~ microcampEntry ~ microcampEntry:", microcampEntry)

      if (!microcampEntry) {
        throw new Error("Microcamp not found");
      }
    }

      const microcampName = microcampEntry.name;
      console.log("🚀 ~ sendTemplateEmail: ~ microcampEntry:", microcampEntry)
      console.log("🚀 ~ sendTemplateEmail: ~ microcampName:", microcampName)

      sgMail.setApiKey(process.env.SENDGRID_API_KEY);

      const filePath = path.resolve(__dirname, "../templates/course-update.hbs");
      const source = fs.readFileSync(filePath, "utf8");
      const template = handlebars.compile(source);

      const htmlContent = template({ microcampName });

      const msg = {
        from: "info@sefactory.io",
        to,
        subject: "Course Update",
        html: htmlContent,
      };

      await sgMail.send(msg);
      ctx.send({ success: true });
    } catch (err) {
      console.error("Email sending error:", err);
      ctx.body = { error: err.message || "Failed to send email" };
    }
  },
};
