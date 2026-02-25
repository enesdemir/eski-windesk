import { Stack, useTheme } from "@mui/material";
import { useInspectorDrawerOpen, useSamplesDrawerOpen } from "./documents/editor/EditorContext";
import InspectorDrawer, { INSPECTOR_DRAWER_WIDTH } from "./InspectorDrawer";
import SamplesDrawer, { SAMPLES_DRAWER_WIDTH } from "./SamplesDrawer";
import TemplatePanel from "./TemplatePanel";
import { useEmailTemplatesQuery } from "@/graphql/queries/notification/emailTemplate.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { useTopbarHeight } from "./useTopbarHeight";

function useDrawerTransition(cssProperty: "margin-left" | "margin-right", open: boolean) {
  const { transitions } = useTheme();
  return transitions.create(cssProperty, {
    easing: !open ? transitions.easing.sharp : transitions.easing.easeOut,
    duration: !open ? transitions.duration.leavingScreen : transitions.duration.enteringScreen,
  });
}

export default function Email() {
  const inspectorDrawerOpen = useInspectorDrawerOpen();
  const samplesDrawerOpen = useSamplesDrawerOpen();
  const topbarHeight = useTopbarHeight();

  const marginLeftTransition = useDrawerTransition("margin-left", samplesDrawerOpen);
  const marginRightTransition = useDrawerTransition("margin-right", inspectorDrawerOpen);
  const { auth } = useAppSelector((state) => state.auth);
  const {
    data: templates,
    loading,
    error,
    refetch,
  } = useEmailTemplatesQuery({
    variables: {
      where: {
        realm_EQ: auth?.realm,
      },
      parentOfEmailTemplateWhere2: {
        isDeleted_EQ: false,
      },
    },
    notifyOnNetworkStatusChange: true,
  });
  return (
    <>
      <InspectorDrawer topbarHeight={topbarHeight} />
      <SamplesDrawer templates={templates} templateRefetch={refetch} topbarHeight={topbarHeight} />

      <Stack
        sx={{
          marginRight: inspectorDrawerOpen ? `${INSPECTOR_DRAWER_WIDTH}px` : 0,
          marginLeft: samplesDrawerOpen ? `${SAMPLES_DRAWER_WIDTH}px` : 0,
          paddingTop: `${topbarHeight}px`,
          height: '100vh',
          boxSizing: 'border-box',
          overflow: 'visible',
          display: 'flex',
          flexDirection: 'column',
          transition: [marginLeftTransition, marginRightTransition].join(", "),
        }}
      >
        <TemplatePanel templateRefetch={refetch} topbarHeight={topbarHeight} />
      </Stack>
    </>
  );
}
