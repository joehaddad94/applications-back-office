/*
 *
 * HomePage
 *
 */

import React, { useState, useEffect } from 'react';
import { getCourses } from '../../services/google';
import { applicantsRequests } from '../../api/applicants';
import {
  Select,
  Option,
  Table,
  Thead,
  Tbody,
  Tr,
  Td,
  Th,
  Box,
  BaseCheckbox,
  Typography,
  Flex,
  Button,
  ModalLayout,
  ModalBody,
  Loader,
} from '@strapi/design-system';
import { invite } from '../../services/google';

const InvitePage = () => {
  const [courseId, setCourseId] = useState(null);
  const [courses, setCourses] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [selectedApplicants, setSelectedApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [invitedApplicantsNumber, setInvitedApplicantsNumber] = useState(0);
  const [showModal, setShowModal] = useState(false);

  const handleSelectApplicant = (applicant) => {
    if (selectedApplicants.find((selectedApplicant) => selectedApplicant.email === applicant.information.email)) {
      setSelectedApplicants(selectedApplicants.filter((selectedApplicant) => selectedApplicant.email !== applicant.information.email));
    } else {
      setSelectedApplicants([...selectedApplicants, { email: applicant.information.email, sef_id: applicant.sef_id }]);
    }
  }

  const handleSelectAllApplicants = () => {
    if (selectedApplicants.length === applicants.length) {
      setSelectedApplicants([]);
    } else {
      setSelectedApplicants(applicants.map((applicant) => ({ email: applicant.information.email, sef_id: applicant.sef_id })));
    }
  }

  const handleInviteApplicants = async () => {
    setShowModal(true);

    for (const applicant of selectedApplicants) {
      const response = await invite(applicant.email, courseId);
      console.log("from handleInviteApplicants", applicant)


      if (response.status == 200) {
        setInvitedApplicantsNumber(invitedApplicantsNumber + 1);
        const newCourses = applicant.invited_courses ? applicant.invited_courses + `${courseId}, ` : `${courseId}, `;
        console.log("from handleInviteApplicants", applicant.sef_id, newCourses)
        await applicantsRequests.updateInvitedApplicantStatus(applicant.sef_id, newCourses);
      }

    }
    setShowModal(false);
    fetchNonInvitedApplicants(courseId);
    setSelectedApplicants([]);
    setLoading(false)
  }

  const fetchNonInvitedApplicants = async (courseId) => {
    setLoading(true)
    const applicants = await applicantsRequests.getNonInvitedApplicants(courseId);
    setApplicants(applicants)
    setLoading(false)
  }

  useEffect(() => {
    getCourses().then(response => {
      setCourses(response.courses)
    });
  }, []);

  useEffect(() => {
    if (courseId)
      fetchNonInvitedApplicants(courseId);
  }, [courseId])

  if (loading) return <div>Loading...</div>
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

      <Box padding={8} background="neutral100">
        <Flex padding={"10px 0"} justifyContent="flex-end">
          <Button
            disabled={selectedApplicants.length === 0 || !courseId}
            onClick={handleInviteApplicants}
          >
            Invite ({selectedApplicants.length})
          </Button>
        </Flex>
        <Table>
          <Thead>
            <Tr>
              <Th>
                <BaseCheckbox
                  checked={selectedApplicants.length === applicants.length}
                  aria-label="Select all entries"
                  onClick={handleSelectAllApplicants}
                />
              </Th>
              <Th>
                <Typography variant="sigma">SEF ID</Typography>
              </Th>
              <Th>
                <Typography variant="sigma">First Name</Typography>
              </Th>
              <Th>
                <Typography variant="sigma">Last Name</Typography>
              </Th>
              <Th>
                <Typography variant="sigma">Email</Typography>
              </Th>
              <Th>
                <Typography variant="sigma">Application</Typography>
              </Th>
            </Tr>
          </Thead>
          <Tbody>
            {applicants.map((applicant, index) => <Tr key={index}>
              <Td>
                <BaseCheckbox
                  checked={selectedApplicants.find((selectedApplicant) => selectedApplicant.email === applicant.information.email)}
                  aria-label={`Select ${applicant.information.email}`}
                  onClick={() => handleSelectApplicant(applicant)}
                />
              </Td>
              <Td>
                <Typography textColor="neutral800" >{applicant.sef_id}</Typography>
              </Td>
              <Td>
                <Typography textColor="neutral800">{applicant.information.first_name}</Typography>
              </Td>
              <Td>
                <Typography textColor="neutral800">{applicant.information.last_name}</Typography>
              </Td>
              <Td>
                <Typography textColor="neutral800">{applicant.information.email}</Typography>
              </Td>
              <Td>
                <Typography textColor="neutral800">{applicant.form_type}</Typography>
              </Td>
            </Tr>)}
          </Tbody>
        </Table>
      </Box>
      {showModal && <ModalLayout labelledBy="Inviting..." width="fit-content">
        <ModalBody>
          <Flex>
            <Loader /> <Typography variant="zeta" textColor="neutral800">{invitedApplicantsNumber}/{selectedApplicants.length} Invited.</Typography>
          </Flex>
        </ModalBody>
      </ModalLayout>}
    </div>
  );
};

export default InvitePage;
