import type { StackProps } from '@mui/material';

import * as React from 'react';
import { useState } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import { Stack, Select, Snackbar, MenuItem, InputLabel, FormControl, OutlinedInput } from '@mui/material';

import { Iconify } from 'src/components/iconify';

const GET_APPLICATIONS = gql`
 query applications {
  applications {
    nodes {
      name
      id
      nodeId
    }
  }
}
`;
const GET_CUSTOMER_INSTANCES = gql`
 query customerInstances {
  customerInstances {
    nodes {
      id
      name
      appId
    }
  }
}
`;
const CREATE_APPLICATION = gql`
mutation CreateApplication($input: CreateApplicationInput!) {
  createApplication(input: $input) {
    application {
      id
      name
    __typename
    }
  }
}`

const CREATE_CUSTOMER_INSTANCE = gql`
mutation CreateCustomerinstance($input: CreateCustomerInstanceInput!) {
  createCustomerInstance(input: $input) {
    customerInstance {
      id
      name
      __typename
    }
  }
}`

export function NavUpgrade({ sx, ...other }: StackProps) {
  const [open, setOpen] = React.useState(false);
  const [openCustomerInstanceModal, setOpenCustomerInstanceModal] = React.useState(false);
  const [snackText, setSnackText] = React.useState<string | null>(null);
  const closeSnack = () => { setSnackText(null); }

  const [createProjectMutation, { loading }] = useMutation(CREATE_APPLICATION, {
    update(cache, { data: { createApplication } }) {
      const newProject = createApplication.application;
      const existingProjects = cache.readQuery({ query: GET_APPLICATIONS });

      cache.writeQuery({
        query: GET_APPLICATIONS,
        data: {
          applications: {
            // @ts-ignore: come on man
            nodes: [...(existingProjects?.applications?.nodes as unknown as any), newProject],
          },
        },
      });
    },
  });

  const [createCustomerInstanceMutation] = useMutation(CREATE_CUSTOMER_INSTANCE
    , {

      update(cache, { data: { createCustomerInstance } }) {
        try {
          console.log({ createCustomerInstance })
          const newProject = createCustomerInstance.customerInstance;
          const existingProjects = cache.readQuery({ query: GET_CUSTOMER_INSTANCES });
          console.log({ existingProjects })
          cache.writeQuery({
            query: GET_CUSTOMER_INSTANCES,
            data: {
              customerInstances: {
                // @ts-ignore: come on man
                nodes: [...(existingProjects?.customerInstances?.nodes as unknown as any), newProject],
              },
            },
          });
        } catch (e) {
          console.log(e)
        }
      }
    }
  );

  const { data: applicationsData } = useQuery(GET_APPLICATIONS);

  const { applications } = applicationsData
  const handleClickOpen = () => {
    setOpen(true);
  };
  const openCustomerModal = () => {
    setOpenCustomerInstanceModal(true);
  };

  const handleClose = async () => {
    // await fetchProjects();
    setOpen(false);
  };

  const handleCloseCustomerModal = async () => {
    // await fetchCustomers();
    setOpenCustomerInstanceModal(false);
  };


  const [selectedApp, setSelectedApp] = useState<any>(null)
  return (
    <>
      <Stack sx={{ px: 2, py: 5, textAlign: 'center', ...sx }} {...other}>
        <Stack alignItems="center">
          <Button variant="contained" onClick={openCustomerModal} >
            <Iconify icon="mingcute:add-line" />
            Create New Customer Instance

          </Button>
          <Button variant="contained" sx={{ marginTop: 1 }} onClick={handleClickOpen} >
            <Iconify icon="mingcute:add-line" />
            Create New Application
          </Button>
        </Stack>
      </Stack >
      {/* create application */}
      <Dialog
        open={open}
        onClose={handleClose}
        PaperProps={{
          component: 'form',
          onSubmit: async (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            const formJson = Object.fromEntries((formData as any).entries());
            const { name } = formJson;
            await createProjectMutation({
              variables: {
                "input": {
                  "application": {
                    name
                  }
                }
              }
            }).then(async () => {
              setSnackText(`Application ${name} created successfully`);
              handleClose();
            }).catch(() => setSnackText(`Failed to create application`))
          },
        }}
      >
        <DialogTitle>New application</DialogTitle>
        <DialogContent>
          <DialogContentText>
            To create a new application please enter the application name. preferably same as realm name.
          </DialogContentText>
          <TextField
            autoFocus
            required
            margin="dense"
            id="name"
            name="name"
            label="Application Name"
            type="text"
            fullWidth
            variant="standard"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button type="submit">Create</Button>
        </DialogActions>
      </Dialog>
      {/* create application ended here */}
      {/* create Customer Instance */}
      <Dialog
        open={openCustomerInstanceModal}
        onClose={handleCloseCustomerModal}
        PaperProps={{
          component: 'form',
          onSubmit: async (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            const formJson = Object.fromEntries((formData as any).entries());
            const { name } = formJson;
            console.log(formJson)
            await createCustomerInstanceMutation({
              variables: {
                "input": {
                  "customerInstance": {
                    name,
                    "appId": selectedApp
                  }
                }
              }
            }).then(async () => {
              setSnackText(`Customer Instance created successfully`);
              handleCloseCustomerModal();
            }).catch(() => setSnackText(`Failed to create customer instance`));
          }
        }
        }
      >
        <DialogTitle>New customer instance</DialogTitle>
        <DialogContent>
          <DialogContentText>
            To create a new customer instance please enter the name. preferably same as realm name.
          </DialogContentText>
          <FormControl fullWidth margin="normal">
            <InputLabel id="application-select-label">Application</InputLabel>
            <Select
              labelId="application-select-label"
              value={selectedApp}
              onChange={event => setSelectedApp(event.target.value)}
              input={<OutlinedInput label="Application" />}

            >
              {
                applications?.nodes?.length && applications?.nodes?.length > 0 ? applications?.nodes.map((app: any) => <MenuItem value={app.id}>{app.name}</MenuItem>) : null
              }
            </Select>
          </FormControl>

          <TextField
            autoFocus
            required
            margin="dense"
            id="name"
            name="name"
            label="Customer's instance Name"
            type="text"
            fullWidth
          />


        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCustomerModal}>Cancel</Button>
          <Button type="submit">Create</Button>
        </DialogActions>
      </Dialog >
      {/* customer instance dialog ended here */}
      < Snackbar
        open={snackText !== null
        }
        autoHideDuration={5000}
        onClose={closeSnack}
        message={snackText}
      />
    </>
  );
}
