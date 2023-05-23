/*
 *
 * HomePage
 *
 */

import React, { useState, useEffect } from 'react';
import { getCourses, getCourseStudents, getCourseWorks, getGrades } from '../../services/google';
import { Button, TextInput, Select, Option, Loader } from '@strapi/design-system';
import axios from 'axios';
import { request } from '@strapi/helper-plugin';

const GradePage = () => {
    const [courseId, setCourseId] = useState(null);
    const [courses, setCourses] = useState([])
    const [courseWorkId, setCourseWorkId] = useState('')
    const [courseWorks, setCourseWorks] = useState([])
    const [courseStudents, setCourseStudents] = useState([])
    const [grades, setGrades] = useState([])
    const [loading, setLoading] = useState(false)

    const handleSubmit = () => {
        console.log("courseStudents", courseStudents);
        setLoading(true)
        getGrades(courseId, courseWorkId).then((response) => {
            setGrades([response.studentSubmissions.map((submission) => {
                return {
                    userId: submission.userId,
                    courseId: submission.courseId,
                    email: (courseStudents?.find((student) => student.userId === submission.userId)).profile.emailAddress,
                    state: submission.state,
                    courseWorkId: submission.courseWorkId,
                    assignedGrade: submission.assignedGrade,
                    submissionId: submission.id,
                    late: false
                }
            })])
        })
    }

    const compareGrades = async () => {
        axios.get("/api/submissions?populate=*", {
            headers: {
                Authorization: `Bearer 228fe938289d20537082eb4cba26fdd43022b5e4c3927a91de5a2e57d807da131533152300d96eb34edbb0b66db95ef42ce1be23ccb5298907bb387164d347adf1ac6c36282e77fe6f2933e890b4dfac9b3bd87686818d50dd3fb6b7e743193348e7e7b12db76fd94267d7e69b17368ab76e13ff92db2e495a2a7f4d61de45d9`
            }
        }).then((response) => {
            grades[0].map((grade) => {
                const userGrade = response.data.data.find((submission) => submission.attributes.userId === grade.email && submission.attributes.courseId === grade.courseId)
                if (!userGrade && (grade.state === "TURNED_IN" || grade.state === "RETURNED")) {
                    axios.post("/api/submissions", {
                        data: {
                            userId: grade.email,
                            courseId: grade.courseId,
                            late: grade.late,
                            grades: [{
                                courseWorkId: grade.courseWorkId,
                                assignedGrade: String(grade.assignedGrade),
                                submissionId: grade.submissionId,
                                state: grade.state
                            }]
                        }
                    }, {
                        headers: {
                            Authorization: `Bearer 228fe938289d20537082eb4cba26fdd43022b5e4c3927a91de5a2e57d807da131533152300d96eb34edbb0b66db95ef42ce1be23ccb5298907bb387164d347adf1ac6c36282e77fe6f2933e890b4dfac9b3bd87686818d50dd3fb6b7e743193348e7e7b12db76fd94267d7e69b17368ab76e13ff92db2e495a2a7f4d61de45d9`
                        }
                    })
                } else if (userGrade && (grade.state === "TURNED_IN" || grade.state === "RETURNED")) {
                    axios.put(`/api/submissions/${userGrade.id}`, {
                        data: {
                            grades: [
                                ...userGrade.attributes.grades.filter((oldGrade) => oldGrade.courseWorkId !== grade.courseWorkId),
                                {
                                    courseWorkId: grade.courseWorkId,
                                    assignedGrade: String(grade.assignedGrade),
                                    submissionId: grade.submissionId,
                                    state: grade.state
                                }]
                        }
                    }, {
                        headers: {
                            Authorization: `Bearer 228fe938289d20537082eb4cba26fdd43022b5e4c3927a91de5a2e57d807da131533152300d96eb34edbb0b66db95ef42ce1be23ccb5298907bb387164d347adf1ac6c36282e77fe6f2933e890b4dfac9b3bd87686818d50dd3fb6b7e743193348e7e7b12db76fd94267d7e69b17368ab76e13ff92db2e495a2a7f4d61de45d9`
                        }
                    });
                }
            })
        }).finally(() => {
            setLoading(false)
        })
    };



    useEffect(() => {
        getCourses().then(response => {
            setCourses(response.courses)
        })
    }, [])

    useEffect(() => {
        if (courseId !== null) {
            getCourseWorks(courseId).then(response => {
                setCourseWorks(response.courseWork)
            })
            getCourseStudents(courseId).then(response => {
                console.log("response", response);
                setCourseStudents(response.students)
            })
        }
    }, [courseId])

    useEffect(() => {
        if (grades.length > 0)
            console.log({ grades })
        compareGrades();
    }, [grades])

    useEffect(() => {
        console.log(courseStudents)
    }, [courseStudents])

    return (
        <div>
            <Select id="select1" label="Course" placeholder="Select Course" onChange={setCourseId} value={courseId} disabled={loading}>
                {courses.map((course) => {
                    return (
                        <Option value={course.id}>
                            {course.name} - {course.section}
                        </Option>
                    )
                })}
            </Select>

            <Select id="select2" label="Course Work" placeholder="Select Course Work" onChange={setCourseWorkId} value={courseWorkId} disabled={loading}>
                {courseWorks.map((courseWork) => {
                    return (
                        <Option value={courseWork.id}>
                            {courseWork.title}
                        </Option>
                    )
                })}
            </Select>
            <Button onClick={handleSubmit} disabled={loading}>{loading ? <Loader small /> : "Get"}</Button>
        </div>
    );
};

export default GradePage;
