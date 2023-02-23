/*
 *
 * HomePage
 *
 */

import React from 'react';
import { Tabs, Tab, TabGroup, TabPanels, TabPanel, Box } from '@strapi/design-system';
import Grades from '../Grades';
import Invite from "../Invite"

const HomePage = () => {
  return (
    <Box padding={8} background="primary100">
      <TabGroup label="Some stuff for the label" id="tabs" onTabChange={selected => console.log(selected)}>
        <Tabs>
          <Tab>Grades</Tab>
          <Tab>Invite</Tab>
        </Tabs>
        <TabPanels>
          <TabPanel>
            <Box color="neutral800" padding={4} background="neutral0">
              <Grades />
            </Box>
          </TabPanel>
          <TabPanel>
            <Box color="neutral800" padding={4} background="neutral0">
              <Invite />
            </Box>
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </Box>
  );
};

export default HomePage;
