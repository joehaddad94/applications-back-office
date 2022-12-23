import axios from "axios";

export const refreshToken = async () => {
    const response = await axios.post('https://www.googleapis.com/oauth2/v4/token', {
        client_id: "879936986561-voio2vjvmeki0s3bpr14molacgrjjb7d.apps.googleusercontent.com",
        client_secret: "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",
        refresh_token: "1//040yE1fTEKuDDCgYIARAAGAQSNwF-L9Irur9jmANN0Ep-opbN7S1-A1cy6XQaEkM__e_9lqs63wvDwNHqWdSKBvfo8ErnPIQTw64",
        grant_type: "refresh_token"
    }, {
        headers: {
            "Content-Type": "application/json"
        }
    })

    if (response.status === 200)
        localStorage.setItem("se_google_token", response.data.access_token)
    else console.log("cannot refresh token")
}

export const isTokenValid = async () => {
    const token = localStorage.getItem("se_google_token");
    if (!token) return false;

    const response = await axios.get("https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=" + token);
    if (response.status === 200 && response.data?.expires_in > 0) return true;
    else return false;

}