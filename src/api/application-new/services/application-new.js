'use strict';

/**
 * application-new service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::application-new.application-new');
