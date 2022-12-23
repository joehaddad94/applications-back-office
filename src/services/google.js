import axios from "axios";

export const refreshToken = async () => {
    const response = await axios.post('https://www.googleapis.com/oauth2/v4/token', {
        client_id: "879936986561-voio2vjvmeki0s3bpr14molacgrjjb7d.apps.googleusercontent.com",
        client_secret: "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",
        refresh_token: "1//04yvi1HwpJHYTCgYIARAAGAQSNwF-L9Ir62f0QUs_ya0DKHS2YwIMZnxFSwHusapVL_mLKpA8hAPgMceT9hufETU7gXvKEJe9jDE",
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
    let valid = false;
    const token = localStorage.getItem("se_google_token");
    if (!token) return valid;

    axios.get("https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=" + token).then(response => {
        if (response.status === 200 && response.data?.expires_in > 0) valid = true;
        else valid = false;
    });
    return valid;

}