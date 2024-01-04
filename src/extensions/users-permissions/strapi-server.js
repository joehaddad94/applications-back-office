const _ = require("lodash");
const utils = require("@strapi/utils");
const { sanitize, yup, validateYupSchema } = utils;
const { ApplicationError, ValidationError } = utils.errors;
const { encrypt } = require("../../api/encryption");
const getService = (name) => {
  return strapi.plugin("users-permissions").service(name);
};
const { validateForgotPasswordBody } = require('../../../node_modules/@strapi/plugin-users-permissions/server/controllers/validation/auth');
const crypto = require('crypto');
const { getAbsoluteAdminUrl, getAbsoluteServerUrl } = utils;

const validateCallbackBody = (params) => {
  const callbackSchema = yup.object({
    identifier: yup.string().required(),
    password: yup.string().required(),
  });
  return validateYupSchema(callbackSchema)(params);
};

const updateCounter = async () => {
  let counterObj = await strapi.db.query("api::setting.setting").findOne();
  const newCounter = parseInt(counterObj.counter) + 1;
  await strapi.db
    .query("api::setting.setting")
    .update({ where: { id: counterObj.id }, data: { counter: newCounter } });
};

const generateId = async () => {
  // get counter
  let counterObj = await strapi.db.query("api::setting.setting").findOne();

  // the counter if formatted as 6 digits where the first two digits are the year and the last four are the counter
  // e.g. 210001 is the first SEFST for 2021
  // check if the year has changed and reset the counter if it has
  const dateToday = new Date();
  const year = dateToday.getFullYear().toString().slice(-2);

  if (counterObj.counter.toString().slice(0, 2) !== year) {
    counterObj.counter = `${year}0001`;
    await strapi.db.query("api::setting.setting").update({
      where: { id: counterObj.id },
      data: { counter: counterObj.counter },
    });
  }

  const sef_id = `SEFST${counterObj.counter}`;

  return sef_id;
};

const sanitizeUser = (user, ctx) => {
  const { auth } = ctx.state;
  const userSchema = strapi.getModel("plugin::users-permissions.user");

  return sanitize.contentAPI.output(user, userSchema, { auth });
};

const registerSchema = yup.object({
  first_name: yup
    .string()
    .min(1, "First name must be at least 1 character")
    .max(50, "First name must not exceed 50 characters")
    .required(),
  last_name: yup
    .string()
    .min(1, "Last name must beat least 1 character")
    .max(50, "Last name must not exceed 50 characters")
    .required(),
  email: yup
    .string()
    .email()
    .min(5, "Email must be at least 5 characters")
    .max(254, "Email must not exceed 254 characters")
    .required(),
  username: yup
    .string()
    .min(5, "Username characters must be at least 5 characters")
    .max(50, "Username must not exceed 50 characters")
    .required(),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(25, "Password must not exceed 25 characters")
    .required(),
});

const validateRegisterBody = validateYupSchema(registerSchema);

module.exports = (plugin) => {
  // const register = plugin.controllers.auth.register;

  plugin.controllers.auth.register = async (ctx) => {
    const pluginStore = await strapi.store({
      type: "plugin",
      name: "users-permissions",
    });

    const settings = await pluginStore.get({ key: "advanced" });

    if (!settings.allow_register) {
      throw new ApplicationError("Register action is currently disabled");
    }

    const params = {
      ..._.omit(ctx.request.body, [
        "confirmed",
        "blocked",
        "confirmationToken",
        "resetPasswordToken",
        "provider",
      ]),
      provider: "local",
    };

    await validateRegisterBody(params);

    const role = await strapi
      .query("plugin::users-permissions.role")
      .findOne({ where: { type: settings.default_role } });

    if (!role) {
      throw new ApplicationError("Impossible to find the default role");
    }

    const { email, username, provider, password } = params;

    if (password.length < 6)
      throw new ApplicationError("Password must be at least 6 characters long");
    if (password.length > 25)
      throw new ApplicationError("Password must not exceed 25 characters long");

    const identifierFilter = {
      $or: [
        { email: email.toLowerCase() },
        { username: email.toLowerCase() },
        { username },
        { email: username },
      ],
    };

    const conflictingUserCount = await strapi
      .query("plugin::users-permissions.user")
      .count({
        where: { ...identifierFilter, provider },
      });

    if (conflictingUserCount > 0) {
      throw new ApplicationError("Email or Username are already taken");
    }

    if (settings.unique_email) {
      const conflictingUserCount = await strapi
        .query("plugin::users-permissions.user")
        .count({
          where: { ...identifierFilter },
        });

      if (conflictingUserCount > 0) {
        throw new ApplicationError("Email or Username are already taken");
      }
    }

    const sef_id = await generateId();

    let newUser = {
      ...params,
      role: role.id,
      email: email.toLowerCase(),
      username,
      confirmed: !settings.email_confirmation,
      sef_id: sef_id,
      hashed_sef_id: encrypt(sef_id),
    };

    const user = await getService("user").add(newUser);

    await updateCounter();

    const sanitizedUser = await sanitizeUser(user, ctx);

    if (settings.email_confirmation) {
      try {
        await getService("user").sendConfirmationEmail(sanitizedUser);
      } catch (err) {
        throw new ApplicationError(err.message);
      }

      return ctx.send({ user: sanitizedUser });
    }

    const jwt = getService("jwt").issue(_.pick(user, ["id"]));

    return ctx.send({
      jwt,
      user: sanitizedUser,
    });
  };

  plugin.controllers.auth.callback = async (ctx) => {
    const provider = ctx.params.provider || "local";
    const params = ctx.request.body;

    const store = strapi.store({ type: "plugin", name: "users-permissions" });
    const grantSettings = await store.get({ key: "grant" });

    const grantProvider = provider === "local" ? "email" : provider;

    if (!_.get(grantSettings, [grantProvider, "enabled"])) {
      throw new ApplicationError("This provider is disabled");
    }

    if (provider === "local") {
      await validateCallbackBody(params);

      const { identifier } = params;

      // Check if the user exists.
      const user = await strapi
        .query("plugin::users-permissions.user")
        .findOne({
          where: {
            provider,
            $or: [
              { email: identifier.toLowerCase() },
              { username: identifier },
            ],
          },
        });

      if (!user) {
        throw new ValidationError("Invalid identifier or password");
      }

      if (!user.password) {
        throw new ValidationError("Invalid identifier or password");
      }

      if (user.loginAttempts <= 0) {
        throw new ValidationError(
          "You have exceeded the maximum number of login attempts. Please contact support."
        );
      }

      const validPassword = await getService("user").validatePassword(
        params.password,
        user.password
      );

      if (!validPassword) {
        await strapi.query("plugin::users-permissions.user").update({
          where: { id: user.id },
          data: { loginAttempts: user.loginAttempts - 1 },
        });

        throw new ValidationError("Invalid identifier or password");
      }

      const advancedSettings = await store.get({ key: "advanced" });
      const requiresConfirmation = _.get(
        advancedSettings,
        "email_confirmation"
      );

      if (requiresConfirmation && user.confirmed !== true) {
        throw new ApplicationError("Your account email is not confirmed");
      }

      if (user.blocked === true) {
        throw new ApplicationError(
          "Your account has been blocked by an administrator"
        );
      }

      const userWithHashedId = {
        ..._.omit(user, ["loginAttempts"]),
        hashed_sef_id: encrypt(user.sef_id),
      };

      // reset login attempts
      await strapi.query("plugin::users-permissions.user").update({
        where: { id: user.id },
        data: { loginAttempts: 5 },
      });

      return ctx.send({
        jwt: getService("jwt").issue({ id: userWithHashedId.id }),
        user: await sanitizeUser(userWithHashedId, ctx),
      });
    }

    // Connect the user with the third-party provider.
    try {
      const user = await getService("providers").connect(provider, ctx.query);

      return ctx.send({
        jwt: getService("jwt").issue({ id: user.id }),
        user: await sanitizeUser(user, ctx),
      });
    } catch (error) {
      throw new ApplicationError(error.message);
    }
  };

  // plugin.controllers.auth.forgotPassword = async (ctx) => {
  //   // // Find the user by email.
  //   // const user = await strapi
  //   //   .query('plugin::users-permissions.user')
  //   //   .findOne({ where: { email: email.toLowerCase() } });

  //   //   console.log('user', user);
    
  //   // if (!user || user.blocked) {
  //   //   return ctx.send({ 
  //   //     status: 'error',
  //   //     message: 'User not found or blocked.'
  //   //    });
  //   // } else {
  //   //   try {
  //   //     const response = await super.forgotPassword(ctx);
  //   //     return response;

  //   //   } catch (error) {
  //   //     console.log(error);
  //   //   }
  //   // }
  //   const { email } = await validateForgotPasswordBody(ctx.request.body);

  //   const pluginStore = await strapi.store({ type: 'plugin', name: 'users-permissions' });

  //   const emailSettings = await pluginStore.get({ key: 'email' });
  //   const advancedSettings = await pluginStore.get({ key: 'advanced' });

  //   // Find the user by email.
  //   const user = await strapi
  //     .query('plugin::users-permissions.user')
  //     .findOne({ where: { email: email.toLowerCase() } });
    
  //   if (!user || user.blocked) {
  //     return ctx.send({ 
  //       status: 'error',
  //       message: 'User not found or blocked.'
  //      });
  //   }

  //   // Generate random token.
  //   const userInfo = await sanitizeUser(user, ctx);

  //   const resetPasswordToken = crypto.randomBytes(64).toString('hex');

  //   const resetPasswordSettings = _.get(emailSettings, 'reset_password.options', {});
  //   const emailBody = await getService('users-permissions').template(
  //     resetPasswordSettings.message,
  //     {
  //       URL: advancedSettings.email_reset_password,
  //       SERVER_URL: getAbsoluteServerUrl(strapi.config),
  //       ADMIN_URL: getAbsoluteAdminUrl(strapi.config),
  //       USER: userInfo,
  //       TOKEN: resetPasswordToken,
  //     }
  //   );

  //   const emailObject = await getService('users-permissions').template(
  //     resetPasswordSettings.object,
  //     {
  //       USER: userInfo,
  //     }
  //   );

  //   const emailToSend = {
  //     to: user.email,
  //     from:
  //       resetPasswordSettings.from.email || resetPasswordSettings.from.name
  //         ? `${resetPasswordSettings.from.name} <${resetPasswordSettings.from.email}>`
  //         : undefined,
  //     replyTo: resetPasswordSettings.response_email,
  //     subject: emailObject,
  //     text: emailBody,
  //     html: emailBody,
  //   };

  //   // NOTE: Update the user before sending the email so an Admin can generate the link if the email fails
  //   await getService('user').edit(user.id, { resetPasswordToken });

  //   // Send an email to the user.
  //   await strapi.plugin('email').service('email').send(emailToSend);

  //   ctx.send({ ok: true });
  // }
  return plugin;
};
