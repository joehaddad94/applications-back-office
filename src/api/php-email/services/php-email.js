'use strict';

/**
 * php-email service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::php-email.php-email');
