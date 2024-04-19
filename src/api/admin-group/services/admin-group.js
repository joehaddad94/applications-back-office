'use strict';

/**
 * admin-group service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::admin-group.admin-group');
