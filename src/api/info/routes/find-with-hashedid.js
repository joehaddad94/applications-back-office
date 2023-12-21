module.exports = {
    routes: [
        {
            method: "GET",
            path: "/information/byid/:hashedId",
            handler: "info.findByHashedId"
        }
    ]
}