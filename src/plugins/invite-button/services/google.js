import axios from 'axios';
import { isTokenValid, refreshToken } from '/src/services/google.js';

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
