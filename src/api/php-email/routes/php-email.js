'use strict';

/**
 * php-email router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::php-email.php-email');
