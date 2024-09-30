'use strict';

/**
 * panel-admin service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::panel-admin.panel-admin');
