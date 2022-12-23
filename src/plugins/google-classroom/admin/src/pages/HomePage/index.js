/*
 *
 * HomePage
 *
 */

import React, { useState, useEffect } from 'react';
import { getCourses, getCourseStudents, getCourseWorks, getGrades } from '../../services/google';
import { Button, TextInput, Select, Option, Loader } from '@strapi/design-system';
import axios from 'axios';

const HomePage = () => {
  const [courseId, setCourseId] = useState(null);
  const [courses, setCourses] = useState([])
  const [courseWorkId, setCourseWorkId] = useState('')
  const [courseWorks, setCourseWorks] = useState([])
  const [courseStudents, setCourseStudents] = useState([])
  const [grades, setGrades] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = () => {
    setLoading(true)
    getGrades(courseId, courseWorkId).then((response) => {
      setGrades([response.studentSubmissions.map((submission) => {
        return {
          userId: submission.userId,
          courseId: submission.courseId,
          email: courseStudents.find((student) => student.userId === submission.userId).profile.emailAddress,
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
    axios.get("http://localhost:1337/api/submissions?populate=*", {
      headers: {
        Authorization: `Bearer 901e1b956c233434b5941b9dc992115a3367f57a7041981092cf6094b5c25310d75545ae513eee574ab451199ffc887a9d7741e90f7362cac56d973de637d1970484253e248f0384f778ada6e85bf2323cf937081e325f165545c523a52885d6b5ba540512e19926964f69eeb1f2826c46575b07febebc7dbc74867812d70cf4`
      }
    }).then((response) => {
      grades[0].map((grade) => {
        const userGrade = response.data.data.find((submission) => submission.attributes.userId === grade.email && submission.attributes.courseId === grade.courseId)
        if (!userGrade && (grade.state === "TURNED_IN" || grade.state === "RETURNED")) {
          axios.post("http://localhost:1337/api/submissions", {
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
              Authorization: `Bearer 901e1b956c233434b5941b9dc992115a3367f57a7041981092cf6094b5c25310d75545ae513eee574ab451199ffc887a9d7741e90f7362cac56d973de637d1970484253e248f0384f778ada6e85bf2323cf937081e325f165545c523a52885d6b5ba540512e19926964f69eeb1f2826c46575b07febebc7dbc74867812d70cf4`
            }
          })
        } else if (userGrade && (grade.state === "TURNED_IN" || grade.state === "RETURNED")) {
          axios.put(`http://localhost:1337/api/submissions/${userGrade.id}`, {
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
              Authorization: `Bearer 901e1b956c233434b5941b9dc992115a3367f57a7041981092cf6094b5c25310d75545ae513eee574ab451199ffc887a9d7741e90f7362cac56d973de637d1970484253e248f0384f778ada6e85bf2323cf937081e325f165545c523a52885d6b5ba540512e19926964f69eeb1f2826c46575b07febebc7dbc74867812d70cf4`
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
        setCourseStudents(response.students)
      })
    }
  }, [courseId])

  useEffect(() => {
    if (grades.length > 0)
      compareGrades();
  }, [grades])

  return (
    <div>
      {/* <TextInput onChange={(e) => setCourseWorkId(e.target.value)} type="text" label="Course Work ID" placeholder="Course Work ID" /> */}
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

export default HomePage;
