import axios from 'axios';
export const refreshToken = async () => {
    const response = await axios.post('https://www.googleapis.com/oauth2/v4/token', {
        client_id: "879936986561-voio2vjvmeki0s3bpr14molacgrjjb7d.apps.googleusercontent.com",
        client_secret: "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",
        refresh_token: "1//04-ZpGoXngzTXCgYIARAAGAQSNwF-L9IrFGHA8lyHeVn3WW3dSsbqq0wTcM0YcmxlrW1BcKFfk-By2xh5kCSlvjGLJfK-FIJQotI",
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

export const invite = async (userId) => {
    if (!(await isTokenValid())) {
        await refreshToken()
    }

    return await axios.post(`https://classroom.googleapis.com/v1/invitations`, {
        "courseId": "560166784092",
        "userId": userId,
        "role": "STUDENT",
        "id": "tech@sefactory.io"
    }, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem("se_google_token")
        }
    })
}
