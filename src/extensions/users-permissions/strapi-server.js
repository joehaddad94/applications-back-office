const _ = require('lodash');
const { getService } = require("@strapi/plugin-users-permissions/server/utils")
const utils = require('@strapi/utils');
const { sanitize } = utils;
const { ApplicationError, ValidationError } = utils.errors;



const {
    validateRegisterBody,
} = require("@strapi/plugin-users-permissions/server/controllers/validation/auth");

const updateCounter = async () => {
    let counterObj = await strapi.db.query("api::setting.setting").findOne();
    const newCounter = parseInt(counterObj.counter) + 1;
    await strapi.db.query("api::setting.setting").update({ where: { id: counterObj.id }, data: { counter: newCounter } });

}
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
        await strapi.db.query("api::setting.setting").update({ where: { id: counterObj.id }, data: { counter: counterObj.counter } });
    }

    const sef_id = `SEFST${counterObj.counter}`;

    return sef_id;
}



const sanitizeUser = (user, ctx) => {
    const { auth } = ctx.state;
    const userSchema = strapi.getModel('plugin::users-permissions.user');

    return sanitize.contentAPI.output(user, userSchema, { auth });
};

module.exports = (plugin) => {
    // const register = plugin.controllers.auth.register;

    plugin.controllers.auth.register = async (ctx) => {

        const pluginStore = await strapi.store({ type: 'plugin', name: 'users-permissions' });

        const settings = await pluginStore.get({ key: 'advanced' });

        if (!settings.allow_register) {
            throw new ApplicationError('Register action is currently disabled');
        }

        const params = {
            ..._.omit(ctx.request.body, [
                'confirmed',
                'blocked',
                'confirmationToken',
                'resetPasswordToken',
                'provider',
            ]),
            provider: 'local',
        };

        await validateRegisterBody(params);

        const role = await strapi
            .query('plugin::users-permissions.role')
            .findOne({ where: { type: settings.default_role } });

        if (!role) {
            throw new ApplicationError('Impossible to find the default role');
        }

        const { email, username, provider } = params;

        const identifierFilter = {
            $or: [
                { email: email.toLowerCase() },
                { username: email.toLowerCase() },
                { username },
                { email: username },
            ],
        };

        const conflictingUserCount = await strapi.query('plugin::users-permissions.user').count({
            where: { ...identifierFilter, provider },
        });

        if (conflictingUserCount > 0) {
            throw new ApplicationError('Email or Username are already taken');
        }

        if (settings.unique_email) {
            const conflictingUserCount = await strapi.query('plugin::users-permissions.user').count({
                where: { ...identifierFilter },
            });

            if (conflictingUserCount > 0) {
                throw new ApplicationError('Email or Username are already taken');
            }
        }

        let newUser = {
            ...params,
            role: role.id,
            email: email.toLowerCase(),
            username,
            confirmed: !settings.email_confirmation,
            sef_id: await generateId(),
        };

        const user = await getService('user').add(newUser);

        await strapi.db.query("api::info.info").create({
            data: {
                email: user.email,
                sef_id: user.sef_id,
                first_name: user.first_name,
                last_name: user.last_name,
                publishedAt: new Date(),
            }
        })

        await updateCounter();

        const sanitizedUser = await sanitizeUser(user, ctx);

        if (settings.email_confirmation) {
            try {
                await getService('user').sendConfirmationEmail(sanitizedUser);
            } catch (err) {
                throw new ApplicationError(err.message);
            }

            return ctx.send({ user: sanitizedUser });
        }

        const jwt = getService('jwt').issue(_.pick(user, ['id']));

        return ctx.send({
            jwt,
            user: sanitizedUser,
        });
    };
    return plugin;
};