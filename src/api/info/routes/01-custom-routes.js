module.exports = {
    routes: [
        {
            method: "GET",
            path: "/information/findSelf",
            handler: "info.findSelf"
        },
        {
            method: "GET",
            path: "/information/byid/:hashedId",
            handler: "info.findByHashedId"
        },
        {
            method: "GET",
            path: "/information/linkToUsers",
            handler: "info.linkToUsers"
        },
        {
            method: "POST",
            path: "/information/report",
            handler: "info.report"
        },
    ]
}