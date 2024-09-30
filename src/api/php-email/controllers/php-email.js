'use strict';

/**
 * php-email controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::php-email.php-email');
