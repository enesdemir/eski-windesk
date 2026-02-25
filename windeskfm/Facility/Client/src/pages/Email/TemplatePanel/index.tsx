import React from 'react';

import { MonitorOutlined, PhoneIphoneOutlined } from '@mui/icons-material';
import { Box, Button, IconButton, Stack, SxProps, ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';
import { Reader } from '@usewaypoint/email-builder';

import EditorBlock from '../documents/editor/EditorBlock';
import {
  resetDocument,
  setSelectedScreenSize,
  useDocument,
  useSelectedMainTab,
  useSelectedScreenSize,
} from '../documents/editor/EditorContext';
import ToggleInspectorPanelButton from '../InspectorDrawer/ToggleInspectorPanelButton';
import ToggleSamplesPanelButton from '../SamplesDrawer/ToggleSamplesPanelButton';
import DownloadJson from './DownloadJson';
import HtmlPanel from './HtmlPanel';
import JsonPanel from './JsonPanel';
import MainTabsGroup from './MainTabsGroup';
import ShareButton from './ShareButton';
import DeleteIcon from '@mui/icons-material/Delete';
import { useDeleteEmailTemplateMutation } from '@/graphql/mutations/notification/notification.muations.hooks';
import getConfiguration from '../getConfiguration';
import { useAppSelector, useAppDispatch } from '@/app/hook';
import { setEmailTemplateByRedux } from '@/features/emailTemplate/emailTemplateSlice';
import useToast from '@/hooks/useToast';
import { useTranslation } from 'react-i18next';

type TemplatePanelProps = {
  templateRefetch: ()=> void;
  topbarHeight: number;
};

const  TemplatePanel: React.FC<TemplatePanelProps> = ({ templateRefetch, topbarHeight }) => {
  const document = useDocument();
  const selectedMainTab = useSelectedMainTab();
  const selectedScreenSize = useSelectedScreenSize();
  const key = useAppSelector((state) => state.emailTemplate.items.key);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const dispatch = useAppDispatch();

  let mainBoxSx: SxProps = {
    height: '100%',
    "& .MuiButtonBase-root": { color:"rgba(0, 0, 0, 0.87)", borderColor:"rgba(0, 0, 0, 0.87)" },
    "& .MuiSvgIcon-root": { color:"rgba(0, 0, 0, 0.87)", borderColor:"rgba(0, 0, 0, 0.87)" },
  };
  if (selectedScreenSize === 'mobile') {
    mainBoxSx = {
      ...mainBoxSx,
      margin: '32px auto',
      width: 370,
      height: 800,
      boxShadow:
        'rgba(33, 36, 67, 0.04) 0px 10px 20px, rgba(33, 36, 67, 0.04) 0px 2px 6px, rgba(33, 36, 67, 0.04) 0px 0px 1px',
    };
  }

  const handleScreenSizeChange = (_: unknown, value: unknown) => {
    switch (value) {
      case 'mobile':
      case 'desktop':
        setSelectedScreenSize(value);
        return;
      default:
        setSelectedScreenSize('desktop');
    }
  };

  const renderMainPanel = () => {
    switch (selectedMainTab) {
      case 'editor':
        return (
          <Box sx={mainBoxSx}>
            <EditorBlock id="root" />
          </Box>
        );
      case 'preview':
        return (
          <Box sx={mainBoxSx}>
            <Reader document={document} rootBlockId="root" />
          </Box>
        );
      case 'html':
        return <HtmlPanel />;
      case 'json':
        return <JsonPanel />;
    }
  };

  const [
    deleteEmailTemplateMutation,
    {
      loading: deleteLoading,
    },
  ] = useDeleteEmailTemplateMutation({});

  const onDelete = () => {

    deleteEmailTemplateMutation({
      variables: {
        input: {
        key
          },
        }
    }).then(()=>{
      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Email Template Deleted"),
        life: 3000,
      });
      resetDocument(getConfiguration(null as any));
      dispatch(setEmailTemplateByRedux({ key: "" }));
      templateRefetch();
    }).catch(err=> {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.data.message : err.message,
        life: 3000,
      })
    })
  };

  return (
    <Stack
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'visible',
      }}
    >
      <Stack
        sx={{
          height: 49,
          borderBottom: 1,
          borderColor: 'divider',
          backgroundColor: 'white',
          position: 'sticky',
          top: `${topbarHeight}px`,
          zIndex: 996, // Below topbar (997) but above content
          px: 1,
          flexShrink: 0,
        }}
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <ToggleSamplesPanelButton />
        <Stack px={2} direction="row" gap={2} width="100%" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={2}>
            <MainTabsGroup />
          </Stack>
          <Stack direction="row" spacing={2}>
            <DownloadJson templateRefetch={templateRefetch} />
           
            <IconButton onClick={onDelete} disabled={!key}> <DeleteIcon/></IconButton>

            <ToggleButtonGroup value={selectedScreenSize} exclusive size="small" onChange={handleScreenSizeChange}>
              <ToggleButton value="desktop">
                <Tooltip title="Desktop view">
                  <MonitorOutlined fontSize="small" />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="mobile">
                <Tooltip title="Mobile view">
                  <PhoneIphoneOutlined fontSize="small" />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>
            <ShareButton />
          </Stack>
        </Stack>
        <ToggleInspectorPanelButton />
      </Stack>
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          minWidth: 370,
          minHeight: 0,
        }}
      >
        {renderMainPanel()}
      </Box>
    </Stack>
  );
}

export default TemplatePanel;