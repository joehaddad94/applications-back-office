import axios from 'axios';
import { isTokenValid, refreshToken } from '/src/services/google.js';

export const invite = async (userId, courseId) => {
    if (!(await isTokenValid())) {
        await refreshToken()
    }

    return await axios.post(`https://classroom.googleapis.com/v1/invitations`, {
        "courseId": courseId,
        "userId": userId,
        "role": "STUDENT",
        "id": "tech@sefactory.io"
    }, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem("se_google_token")
        }
    })
}
