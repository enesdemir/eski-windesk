import { Dropdown } from "primereact/dropdown";
import { useTranslation } from "react-i18next";
import { useGetTaskStateGroupsQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";
import { LeakRemoveTwoTone } from "@mui/icons-material";

interface Params {
  taskId: string;
  taskCode: string;
  selectedGroup: string;
  setSelectedGroup: React.Dispatch<React.SetStateAction<string>>;
}

const WorkFlowStateGroups = ({ taskId, taskCode, selectedGroup, setSelectedGroup }: Params) => {
  const { t } = useTranslation(["common"]);

  // -------------------
  // STATE GROUPS QUERY
  // -------------------

  const { data: groupsData } = useGetTaskStateGroupsQuery({
    variables: {
      where: {
        id: +taskId,
        isDeleted: false,
        isCanceled: false,
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false,
          OR: [
            {
              hasDone: false,
            },
            {
              hasAssignedToUser: false,
            },
          ],
        },
        node: {
          isCanceled: false,
          isDeleted: false,
        },
      },
      willAssignToUserGroupsConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      issueRequestTypeConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false
        },
      },
     
       issueRequestTypeConnectionWhere3: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false
        },
      },
    },
  });

  console.log("============================================",groupsData)

  let grps =
    groupsData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.willAssignToUserGroupsConnection?.edges?.map(
      (item) => {
        let taskIssueRequestTypeCode = groupsData?.taskGenerals?.[0]?.issueRequestTypeConnection?.edges?.[0]?.node.rootParentsOfIssueRequestType?.[0]?.code;
        if (taskIssueRequestTypeCode) {
          if (!item?.node?.issueRequestTypeConnection?.edges?.[0]?.node?.code ||
              item?.node?.issueRequestTypeConnection?.edges?.[0]?.node?.code === taskIssueRequestTypeCode) {
             return { groupId: item?.node?.id, groupName: item?.node?.name}
          }
        }
        else {
           return { groupId: item?.node?.id, groupName: item?.node?.name};
        }
      },
    );
    grps = grps?.filter((item) => item !== undefined) || [];


  return (
    <div className="field col-12 md:col-8" style={{ textAlign: "left" }}>
      <h5 style={{ fontWeight: "bold" }}>{t("Task State Group Change Menu")}</h5>
      <h5 style={{ fontWeight: "bold" }}>
        {t("Task Code:")}
        {taskCode}
      </h5>
      <Dropdown
        id="stateGroups"
        options={grps}
        optionLabel="groupName"
        optionValue="groupId"
        onChange={(e) => setSelectedGroup(e.value)}
        style={{ width: "100%" }}
        disabled={false}
        value={selectedGroup}
      />
    </div>
  );
};

export default WorkFlowStateGroups;
