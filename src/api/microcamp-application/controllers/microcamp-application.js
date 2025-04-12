'use strict';

/**
 * microcamp-application controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::microcamp-application.microcamp-application', ({strapi})=> ({
    async create(ctx){
        const {data} = ctx.request.body;
        const microcampSlug = data.microcamp;

        const microcampEntry = await strapi.db.query("api::microcamp.microcamp").findOne({
            where: {code: microcampSlug}
        });

        if(!microcampEntry) return ctx.badRequest("Microcamp not found");
        
        data.microcamp = microcampEntry.id;
        
        const response = await super.create(ctx);

        return response;
    }
}));
