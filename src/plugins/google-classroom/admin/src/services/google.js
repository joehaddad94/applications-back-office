import axios from 'axios';
import { isTokenValid, refreshToken } from '/src/services/google.js';

export const invite = async (userId, courseId) => {
    if (!(await isTokenValid())) {
        await refreshToken()
    }
    try {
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
    } catch (e) {
        return e.response.data.error;
    }
}

export const getGrades = async (courseId, courseWorkId) => {
    if (!(await isTokenValid())) {
        await refreshToken()
    }
    const response = await axios.get(`https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${courseWorkId}/studentSubmissions`, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem("se_google_token")
        }
    })
    return response.data
}

export const getCourseWorks = async (courseId) => {
    if (!(await isTokenValid())) {
        await refreshToken()
    }
    const response = await axios.get(`https://classroom.googleapis.com/v1/courses/${courseId}/courseWork`, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem("se_google_token")
        }
    })
    return response.data
}

export const getCourseStudents = async (courseId) => {
    if (!(await isTokenValid())) {
        await refreshToken()
    }
    const response = await axios.get(`https://classroom.googleapis.com/v1/courses/${courseId}/students`, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem("se_google_token")
        }
    })
    return response.data
}

export const getCourses = async (courseId) => {
    console.log("TOKEN VALID:", await isTokenValid())
    if (!(await isTokenValid())) {
        await refreshToken()
    }
    const response = await axios.get(`https://classroom.googleapis.com/v1/courses`, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem("se_google_token")
        }
    })
    return response.data
}



