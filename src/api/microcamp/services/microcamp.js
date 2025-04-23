'use strict';

/**
 * microcamp service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::microcamp.microcamp');
