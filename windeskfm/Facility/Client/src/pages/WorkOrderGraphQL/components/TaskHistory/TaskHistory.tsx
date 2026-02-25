import { ProgressSpinner } from "primereact/progressspinner";
import { useTranslation } from "react-i18next";
import { useEffect, useMemo, useState } from "react";
import TaskService from "@/services/tasks";
import useToast from "@/hooks/useToast";
import { Timeline } from "primereact/timeline";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetWSGroupByIdMultiple from "@/hooks/useGetWSGroupsMultiple";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { useGetSparesByIdMultiple } from "@/hooks/useGetMaterialsMultiple";
import { useGetResourcesByIdMultiple } from "@/hooks/useGetMaterialsMultiple";
import { useAppSelector } from "@/app/hook";
import "./TaskHistory.css";

interface Params {
  taskData?: any;
}

const history = [{ status: "Görev Tamamlandı", date: "17/10/2023 16:05", icon: "pi pi-check", color: "#4CAF50" }];

export const TaskHistory = ({ taskData }: Params) => {
  const lang = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const [taskHistoryData, setTaskHistoryData] = useState<any>([]);
  const [taskHistoryLoading, setTaskHistoryLoading] = useState(false);
  const { toast } = useToast();

  const getTaskHistory = (taskId: string) => {
    setTaskHistoryLoading(true);
    TaskService.getTaskHistory(taskId)
      .then(async (res) => {
        setTaskHistoryData(res.data);
        setTaskHistoryLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setTaskHistoryLoading(false);
      });
  };

  const allAssignUserReferenceIds = useMemo(() => {
    const ids = taskHistoryData.map((item: any) => item.user?.user).filter(Boolean);
    return Array.from(new Set(ids));
  }, [taskHistoryData]);

  const { data: userData, loading: userLoading } = useGetUsersByIdMultiple(
    (allAssignUserReferenceIds as string[]) || [],
  );

  const getUserData = (userReferenceId: string) => {
    return userData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  //useGetResourcesByIdMultiple
  const allResourcesReferenceIds = useMemo(() => {
    const ids = taskHistoryData.map((item: any) => +item?.resource?.resource).filter(Boolean);

    return Array.from(new Set(ids));
  }, [taskHistoryData]);

  const { data: resourceData, loading: resourceLoading } = useGetResourcesByIdMultiple(
    (allResourcesReferenceIds as number[]) || [],
    lang,
  );

  const getResourceData = (resourceReferenceId: number) => {
    return resourceData?.find((resource) => resource?.id === resourceReferenceId) || null;
  };

  //useGetSparesByIdMultiple
  const allSparesReferenceIds = useMemo(() => {
    const ids = taskHistoryData.map((item: any) => +item?.spare?.spare).filter(Boolean);
    return Array.from(new Set(ids));
  }, [taskHistoryData]);
  const { data: spareData, loading: spareLoading } = useGetSparesByIdMultiple(
    (allSparesReferenceIds as number[]) || [],
    lang,
  );

  const getSpareData = (spareReferenceId: number) => {
    return spareData?.find((spare) => spare?.id === spareReferenceId) || null;
  };

  const allAssignGroupIds = useMemo(() => {
    const ids = taskHistoryData
      .filter((item: any) => item.phase?.phase?.trim() === "Our")
      .map((item: any) => item.userGroup?.userGroup)
      .filter((id: any) => typeof id === "number");
    return Array.from(new Set(ids));
  }, [taskHistoryData]);

  const { data: groupData, loading: groupLoading } = useGetWSGroupByIdMultiple((allAssignGroupIds as number[]) || []);

  const getAGroupData = (groupId: string) => {
    const numericId = Number(groupId);

    // Flatten all user groups from all workspaces
    const allGroups =
      groupData?.flatMap((workspace: any) => workspace?.usingWorkspaceAsUserGroupUserGroups || []) || [];

    return allGroups.find((group: any) => group.id == numericId) || null;
  };



  

  const allApproveUserReferenceIds = useMemo(() => {
    const ids = taskHistoryData
      .filter((item: any) => item.approvedUsers?.length > 0)
      .flatMap((item: any) => item.approvedUsers.map((user: any) => user.approvedUser))
      .filter(Boolean);

    const idsOne = taskHistoryData
      .filter((item: any) => item.approvedUser?.length > 0)
      .flatMap((item: any) => item.approvedUser.map((user: any) => user.approvedUser))
      .filter(Boolean);

    return Array.from(new Set([...ids, ...idsOne]));
  }, [taskHistoryData]);

  const { data: approveUserData, loading: approveUserLoading } = useGetUsersByIdMultiple(
    (allApproveUserReferenceIds as string[]) || [],
  );

  const getApproveUserData = (userReferenceId: string) => {
    return approveUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };






  const allRejectUserReferenceIds = useMemo(() => {
    const ids = taskHistoryData
      .filter((item: any) => item.rejectedUser?.length > 0)
      .flatMap((item: any) => item.rejectedUser.map((user: any) => user.rejectedUser))
      .filter(Boolean);

    return Array.from(new Set(ids));
  }, [taskHistoryData]);
  const { data: rejectUserData, loading: rejectUserLoading } = useGetUsersByIdMultiple(
    (allRejectUserReferenceIds as string[]) || [],
  );
  const getRejectUserData = (userReferenceId: string) => {
    return rejectUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const mappedHistoryData = useMemo(() => {
    return taskHistoryData.map((item: any) => {
      const userReferenceId = item?.user?.user;
      const userGroupId = item?.userGroup?.userGroup;
      const spareId = item?.spare?.spare;
      const resourceId = item?.resource?.resource;

      const user = userReferenceId ? getUserData(userReferenceId) : null;
      const group = userGroupId ? getAGroupData(userGroupId) : null;
      const spare = spareId ? getSpareData(+spareId) : null;
      const resource = resourceId ? getResourceData(+resourceId) : null;

      const approvedUser = item?.approvedUser
        ?.map((user: any) => {
          const userData = getApproveUserData(user.approvedUser);
          return userData ? userData : null;
        })
        .filter(Boolean);

      const approvedUsers = item?.approvedUsers
        ?.map((user: any) => {
          const userData = getApproveUserData(user.approvedUser);
          return userData ? userData : null;
        })
        .filter(Boolean);

      const rejectedUser = item?.rejectedUser
        ?.map((user: any) => {
          const userData = getRejectUserData(user.rejectedUser);
          return userData ? userData : null;
        })
        .filter(Boolean);

      return {
        ...item,
        user: user,
        userGroup: group,
        approvedUserOriginal: approvedUser,
        approvedUsersOriginal: approvedUsers,
        rejectedUserOriginal: rejectedUser,
        spareOriginal: spare,
        resourceOriginal: resource,
      };
    });
  }, [taskHistoryData, userData, groupData, approveUserData, spareData, resourceData]);

  console.log("mappedHistoryData ===================================== ",mappedHistoryData)

  const finalMappedHistoryData = useMemo(() => {
    return mappedHistoryData
      .map((item: any) => {
        const taskCode = taskData?.taskCode;




        if (item?.phase?.phase?.trim() === "New") {
          const status =
            taskCode +
            " - " +
            t("Task was started by user <user> in the <state> state", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              state: item?.state?.state,
              //previousState: item?.previousState,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }


      
        if (item?.phase?.phase?.trim() === "Assigned") {
          const status =
            taskCode +
            " - " +
            t("<state> state taken over by <user>", {
              state: item?.state?.state,
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }


        if (item?.phase?.phase?.trim() === "State Changed") {
          if (item?.state?.state && item?.previousState?.previousState) {
            const status =
              taskCode +
              " - " +
              t("State has been changed from <previousState> to <state> by <user>", {
                state: item?.state?.state,
                previousState: item?.previousState?.previousState,
                user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`
              });
            const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
            const icon = "pi pi-book";
            const color = "#607D8B";
            return { status, date, icon, color };
          }
        }



        if (item?.phase?.phase?.trim() === "Our") {
          const status = taskCode + " - " + t("assigned to <group>", { group: item?.userGroup?.name });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }


        if (item?.phase?.phase?.trim() === "WaitingForApprove") {
          const status = taskCode + " - " + t("<state> waiting for approve by <groups>", {
            state: item?.state?.state,
            groups: item?.couldBeApproverGroups?.map((group: any) => group?.couldBeApproverGroup).join(", ")
          });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }


        if (item?.phase?.phase?.trim() === "StillWaitingForApprove") {
          const status =
            taskCode +
            " - " +
            t("<state> state approved by <user>", {
              user: `${item?.approvedUserOriginal?.[0]?.firstName} ${item?.approvedUserOriginal?.[0]?.lastName}`,
              state: item?.state?.state
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.[0]?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }



        if (item?.phase?.phase?.trim() === "Approved") {
          const status =
            taskCode +
            " - " +
            t("Approve process of <state> state finished", {
              state: item?.state?.state
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.[0]?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }


        if (item?.phase?.phase?.trim() === "Rejected") {
          const status =
            taskCode +
            " - " +
            t("<state> state rejected by <user>", {
              user: `${item?.rejectedUserOriginal?.[0]?.firstName} ${item?.rejectedUserOriginal?.[0]?.lastName}`,
              state: item?.state?.state
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }
        if (item?.phase?.phase?.trim() === "Effort") {
          const status =
            taskCode +
            " - " +
            t("effort added by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              startDate: convertToLocalDateTimeFromUTC(item?.startDate?.startDate, taskData?.timeZone),
              endDate: convertToLocalDateTimeFromUTC(item?.endDate?.endDate, taskData?.timeZone),
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }
        if (item?.phase?.phase?.trim() === "EffortDeleted") {
          const status =
            taskCode +
            " - " +
            t("effort deleted by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              startDate: convertToLocalDateTimeFromUTC(item?.startDate?.startDate, taskData?.timeZone),
              endDate: convertToLocalDateTimeFromUTC(item?.endDate?.endDate, taskData?.timeZone),
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }
        if (item?.phase?.phase?.trim() === "Note") {
          const status =
            taskCode +
            " - " +
            t("note added by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "NoteDeleted") {
          const status =
            taskCode +
            " - " +
            t("note deleted by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "RequestedSpare") {
          const status =
            taskCode +
            " - " +
            t("<amount> <measurementUnit> <spare> requested by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              amount: item?.amount?.amount,
              measurementUnit: item?.spareOriginal?.measurementName,
              spare: item?.spareOriginal?.name,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "RequestedSpareForMaterialRequest") {
          const status =
            taskCode +
            " - " +
            t("<amount> <measurementUnit> <spare> requested by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              amount: item?.amount?.amount,
              measurementUnit: item?.spareOriginal?.measurementName,
              spare: item?.spareOriginal?.name,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "RequestedResource") {
          const status =
            taskCode +
            " - " +
            t("<amount> <measurementUnit> <resource> requested by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              amount: item?.amount?.amount,
              measurementUnit: item?.resourceOriginal?.measurementName,
              resource: item?.resourceOriginal?.name,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "RequestedResourceForMaterialRequest") {
          const status =
            taskCode +
            " - " +
            t("<amount> <measurementUnit> <resource> requested by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              amount: item?.amount?.amount,
              measurementUnit: item?.resourceOriginal?.measurementName,
              resource: item?.resourceOriginal?.name,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "UsedSpare") {
          const status =
            taskCode +
            " - " +
            t("<amount> <measurementUnit> <spare> used by <user>", {
              user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              amount: item?.amount?.amount,
              measurementUnit: item?.spareOriginal?.measurementName,
              spare: item?.spareOriginal?.name,
            });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "UsedResource") {
          const status =taskCode + " - " + t("<amount> <measurementUnit> <resource> used by <user>", {
            user: `${item?.user?.firstName} ${item?.user?.lastName}`,
            amount: item?.amount?.amount,
            measurementUnit: item?.resourceOriginal?.measurementName,
            resource: item?.resourceOriginal?.name,
          });
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "Document") {
          const status = (
            <>
              {taskCode +
                " - " +
                t("document added by <user>", {
                  user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
                })}{" "}
              {/* <a href={item?.url?.url} target="_blank">
              <i className="pi pi-external-link"></i>
            </a> */}
            </>
          );
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "DocumentDeleted") {
          const status = (
            <>
              {taskCode +
                " - " +
                t("document deleted by <user>", {
                  user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
                })}
            </>
          );
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }

        if (item?.phase?.phase?.trim() === "Image") {
          const status = (
            <>
              {taskCode + " - " + t("image added by <user>", {
                user: `${[item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username}`,
              })}{" "}
              {/* <a href={item?.url?.url} target="_blank">
                <i className="pi pi-external-link"></i>
              </a> */}
            </>
          );
          const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
          const icon = "pi pi-book";
          const color = "#607D8B";
          return { status, date, icon, color };
        }


        if (item?.phase?.phase?.trim() === "IssueRequestTypeAdded") {
          const status =
            taskCode +
            " - " +

            t("request type: <name>", {name: item?.name?.name})+" "+
            t("added by <user>", {
               user: [item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username
             });

            // "request type"+":"+item?.name?.name+" "+"added by"+ " " +
            // [item?.user?.firstName, item?.user?.lastName].filter(Boolean).join(" ") || item?.user?.username;

            const date = convertToLocalDateTimeFromUTC(item?.date?.date, taskData?.timeZone);
            const icon = "pi pi-book";
            const color = "#607D8B";
            return { status, date, icon, color };
           }
      })
      .filter(Boolean);
  }, [mappedHistoryData]);



  useEffect(() => {
    if (taskData?.id !== undefined) {
      getTaskHistory(taskData?.id);
    }
  }, [taskData?.id]);

  const opposite = (item: any) => {
    return <small className="p-text-secondary">{item?.date}</small>;
  };

  const content = (item: any) => {
    return (
      // <Card title={item.status} style={{ boxShadow: 'none', padding: '0.5rem 0' }}>
      // </Card>
      <span>{item?.status}</span>
    );
  };

  const marker = (item: any) => {
    return (
      <span className="custom-marker p-shadow-2" style={{ backgroundColor: item?.color }}>
        <i className={item?.icon}></i>
      </span>
    );
  };

  return (
    <>
      {taskHistoryLoading ? (
        <div className="flex justify-content-center align-items-center	">
          <ProgressSpinner />
        </div>
      ) : (
        <div className="task-history-container">
          {finalMappedHistoryData.length > 0 ? (
            <Timeline
              value={finalMappedHistoryData}
              align="left"
              opposite={opposite} // Sol taraf date
              content={content} // içerik sağ taraf
              marker={marker} // ikon
              className="customized-timeline"
            />
          ) : (
            <p style={{ marginLeft: "1rem", paddingBottom: "1rem" }}>{t("No task history available for this task.")}</p>
          )}
        </div>
      )}
    </>
  );
};
