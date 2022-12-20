import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { Button, } from '@strapi/design-system/Button';
import { Dialog, DialogBody, DialogFooter, Typography, Flex, Stack, Alert } from '@strapi/design-system';
import { useCMEditViewDataManager } from '@strapi/helper-plugin';
import usePluginsQueryParams from '@strapi/admin/admin/src/content-manager/hooks/usePluginsQueryParams';
import { invite } from "../../../../services/google.js";
import { Trash, ExclamationMarkCircle } from '@strapi/icons';
const InviteButton = () => {
  const { modifiedData, layout } = useCMEditViewDataManager();
  const [isOpen, setIsOpen] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState("")



  const {
    push,
    location: { pathname },
  } = useHistory();

  const { formatMessage } = useIntl();
  const pluginsQueryParams = usePluginsQueryParams();

  const handleInvite = async () => {
    invite(modifiedData.email).then(response => {
      setIsOpen(false);
      if (response.status === 200) {
        setShowAlert(true)
        setTimeout(() => {
          setShowAlert(false)
        }
          , 5000)
      } else {
        if (response.status === 409) {
          setErrorMessage("Invitation already exists");
        } else {
          setErrorMessage("Something went wrong");
        }

        setShowErrorAlert(true)
        setTimeout(() => {
          setShowErrorAlert(false)
        }, 5000)

      }
    })


  }

  const content = {
    id: 'invite-button.components.invite.button',
    defaultMessage: 'Invite to classroom',
  }

  return (
    <>
      {
        modifiedData.id &&
        <Button variant="primary" onClick={() => setIsOpen(true)}>
          {formatMessage(content)}
        </Button>
      }

      <Dialog onClose={() => setIsOpen(false)} isOpen={isOpen}>
        <DialogBody icon={<ExclamationMarkCircle />}>
          <Stack spacing={2}>
            <Flex justifyContent="center">
              <Typography id="confirm-description">Are you sure you want to send an invitation?</Typography>
            </Flex>
          </Stack>
        </DialogBody>
        <DialogFooter startAction={<Button onClick={() => setIsOpen(false)} variant="tertiary">
          Cancel
        </Button>} endAction={<Button onClick={handleInvite} variant="primary-light" startIcon={<Trash />}>
          Confirm
        </Button>} />
      </Dialog>

      {showAlert && <div style={{ position: "fixed", bottom: 20, zIndex: 999, width: "15%" }}>
        <Alert closeLabel="Close alert" title="" variant="success">Invitation sent</Alert>
      </div>}
      {showErrorAlert && <div style={{ position: "fixed", bottom: 20, zIndex: 999, width: "15%" }}>
        <Alert closeLabel="Close alert" title="" variant="danger">{errorMessage}</Alert>
      </div>}
    </>
  )
}

export default InviteButton
