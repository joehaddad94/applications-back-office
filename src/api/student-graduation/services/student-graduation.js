'use strict';

/**
 * student-graduation service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::student-graduation.student-graduation');
