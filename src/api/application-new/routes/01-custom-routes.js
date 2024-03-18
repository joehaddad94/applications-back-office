module.exports = {
    routes: [
        {
            method: 'GET',
            path: '/application-news/findSelf',
            handler: 'application-new.findSelf',
        },
        {
            method: 'POST',
            path: '/application-news/apply',
            handler: 'application-new.apply',
        },
        {
            method: 'POST',
            path: '/application-news/report',
            handler: 'application-new.report',
        },
    ]
}