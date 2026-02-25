import { Avatar } from "primereact/avatar";
import { Button } from "primereact/button";
import { Skeleton } from "primereact/skeleton";
import { Divider } from "primereact/divider";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { useLazyParams } from "@/hooks/useLazyParams";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import UserSearchDialog from "./UserSearchDialog";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import CategoryProtocolReport01 from "@/pages/Reports/CategoryProtocolReports/reports/CategoryProtocolReport01";
import SpaceReport01 from "@/pages/Reports/SpaceReports/tables/SpaceReport01";
import { CallSource } from "@/Enums/Call/call.enum";
import "../CallCenterPage.css";

interface Params {
  selectedUser: any;
  setSelectedUser: React.Dispatch<React.SetStateAction<any>>;
  callSource?: string;
  phoneCallData?: any;
  selectedCallData?: any;
  missedCallTaskData?: any;
  relatedTaskData?: any;
}

export default function CallInformations({
  selectedUser,
  setSelectedUser,
  callSource,
  phoneCallData,
  selectedCallData,
  missedCallTaskData,
  relatedTaskData,
}: Params) {
  const [userSearchDialog, setUserSearchDialog] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const [showCategoryProtocolReports, setShowCategoryProtocolReports] = useState(false);
  const [showSpaceListReports, setShowSpaceListReports] = useState(false);
  const lazyParams = useLazyParams();
  const { t } = useTranslation(["common"]);

  const requestedByReferenceId = useMemo(() => {
    if (phoneCallData?.requestedBy?.referenceId) {
      return phoneCallData.requestedBy.referenceId;
    }
    if (selectedCallData?.requestedByConnection?.edges?.[0]?.node?.referenceId) {
      return selectedCallData.requestedByConnection.edges[0].node.referenceId;
    }
    if (relatedTaskData?.requestedBy?.referenceId) {
      return relatedTaskData.requestedBy.referenceId;
    }
    return null;
  }, [phoneCallData, selectedCallData, relatedTaskData]);

  console.log("phoneCallData", phoneCallData);

  const {
    data: callUserData,
    loading: callUserLoading,
    error: callUserError,
  } = useGetUsersWithoutWorkspacesByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth.auth.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: requestedByReferenceId,
      },
      parentOfUsersAggregateWhere2: {
        isDeleted: false,
        referenceId: requestedByReferenceId,
      },
      options: {
        limit: lazyParams.lazyParams.rows,
        offset: lazyParams.lazyParams.first,
        sort: [
          {
            username: lazyParams.lazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
          },
        ],
      },
    },
    skip: !requestedByReferenceId,
  });

  const mappedCallUser = (usersData: any) => {
    const mappedUser = {
      firstName: usersData?.users?.[0]?.parentOfUsers?.[0]?.firstName,
      lastName: usersData?.users?.[0]?.parentOfUsers?.[0]?.lastName,
      username: usersData.users?.[0]?.parentOfUsers?.[0]?.username,
      referenceId: usersData?.users?.[0]?.parentOfUsers?.[0]?.referenceId,
      email: usersData?.users?.[0]?.parentOfUsers?.[0]?.email,
      company: usersData?.users?.[0]?.parentOfUsers?.[0]?.company,
      image: usersData?.users?.[0]?.parentOfUsers?.[0]?.image,
      phone: usersData?.users?.[0]?.parentOfUsers?.[0]?.phone,
      department: usersData?.users?.[0]?.parentOfUsers?.[0]?.department,
      jobTitle: usersData?.users?.[0]?.parentOfUsers?.[0]?.jobTitle,
    };

    return mappedUser;
  };

  const memoizedMappedCallUser = useMemo(
    () => (callUserData ? mappedCallUser(callUserData) : null),
    [callUserData, requestedByReferenceId],
  );

  useEffect(() => {
    if (!selectedUser && memoizedMappedCallUser && callSource !== CallSource.HELP_DESK) {
      setSelectedUser(memoizedMappedCallUser);
    }
  }, [memoizedMappedCallUser, selectedUser, callSource]);

  const handleOpenUserSearchDialog = () => {
    setUserSearchDialog(true);
  };

  const handleCloseUserSearchDialog = () => {
    setUserSearchDialog(false);
  };

  return (
    <div className="call-info-card card">
      <div className="flex flex-column align-items-center justify-content-between" style={{ overflowY: "auto" }}>
        <div className="flex flex-column align-items-center w-full">
          <Divider align="center">
            <div className="inline-flex align-items-center mb-3">
              <i className="pi pi-phone mr-2"></i>
              <b>Çağrı Bilgileri</b>
            </div>
          </Divider>
          {phoneCallData?.ani && (
            <div className="flex align-items-center justify-content-center">
              <span className="font-medium">
                {t("Caller Number")}: {phoneCallData.ani}
              </span>
            </div>
          )}
          {missedCallTaskData?.ANI && (
            <div className="flex align-items-center justify-content-center">
              <span className="font-medium">
                {t("Callee Number")}: {missedCallTaskData.ANI}
              </span>
            </div>
          )}
          <Button
            label="Kullanıcı Ara / Değiştir"
            icon="pi pi-search"
            className="w-full mb-2 mt-4"
            style={{
              backgroundColor: "#1976d2",
              borderColor: "#1976d2",
              borderRadius: "25px",
              padding: "12px 24px",
            }}
            onClick={handleOpenUserSearchDialog}
          />

          <div className="call-status-circle mb-4">
            {callUserLoading ? (
              <Skeleton shape="circle" size="7rem" className="mr-2"></Skeleton>
            ) : (
              <Avatar
                {...(selectedUser?.image?.[0]?.url && { image: selectedUser?.image?.[0]?.url })}
                label={`${selectedUser?.firstName?.split(" ")[0]?.charAt(0) || ""}${selectedUser?.lastName?.split(" ")[0]?.charAt(0) || ""}`.toUpperCase()}
                size="xlarge"
                style={{
                  // backgroundColor:userData?.image?.[0]?.url ? "transparent" : "#1976d2",
                  width: "120px",
                  height: "120px",
                  fontSize: "1.5rem",
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.3)",
                }}
                className={`${selectedUser?.image?.[0]?.url ? "bg-transparent" : "bg-teal-300 text-white font-bold text-4xl"}`}
                shape="circle"
              />
            )}
          </div>
          <div className="flex align-items-center justify-content-center mb-4">
            <i className="pi pi-user text-xl mr-2"></i>
            {callUserLoading ? (
              <Skeleton width="10rem" className="mb-2"></Skeleton>
            ) : (
              <span>
                {selectedUser && selectedUser.firstName && selectedUser.lastName
                  ? `${selectedUser.firstName} ${selectedUser.lastName}`
                  : "-"}
              </span>
            )}
          </div>

          <div className="flex align-items-center justify-content-center mb-4">
            <i className="pi pi-id-card text-xl mr-2"></i>
            {callUserLoading ? (
              <Skeleton width="10rem" className="mb-2"></Skeleton>
            ) : (
              <span> {selectedUser?.jobTitle || "-"}</span>
            )}
          </div>

          <div className="flex align-items-center justify-content-center mb-4">
            <i className="pi pi-phone text-xl mr-2"></i>
            {callUserLoading ? (
              <Skeleton width="10rem" className="mb-2"></Skeleton>
            ) : (
              <span> {selectedUser?.phone || "-"}</span>
            )}
          </div>
          <Divider align="center"></Divider>
          <div className="flex align-items-center justify-content-center mb-2">
            <i className="pi pi-map-marker text-xl mr-2"></i>
            {callUserLoading ? (
              <Skeleton width="10rem" className="mb-2"></Skeleton>
            ) : (
              <span className="font-medium">{phoneCallData?.location?.locationName || "-"}</span>
            )}
          </div>
        </div>

        <div className="flex flex-column align-items-center w-full">
          <Divider align="center"></Divider>
          <p
            className="font-medium"
            style={{ cursor: "pointer", color: "#1976d2" }}
            onClick={() => setShowCategoryProtocolReports(true)}
          >
            {t("Category Protocol")}
          </p>
          <p
            className="font-medium"
            style={{ cursor: "pointer", color: "#1976d2" }}
            onClick={() => setShowSpaceListReports(true)}
          >
            {t("Space List")}
          </p>
          <Divider align="center"></Divider>
          <p className="font-medium" style={{ cursor: "pointer", color: "#1976d2" }}>
            Aktivasyon Anahtarı Gönder
          </p>

          <Divider align="center"></Divider>
          <div className="flex gap-3 mt-3">
            <Button
              icon="pi pi-comment"
              className="p-button-secondary p-button-outlined"
              style={{ borderRadius: "8px" }}
            />
            <Button
              icon="pi pi-envelope"
              className="p-button-secondary p-button-outlined"
              style={{ borderRadius: "8px" }}
            />
          </div>
        </div>
      </div>

      <UserSearchDialog
        show={userSearchDialog}
        setShow={setUserSearchDialog}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        handleCloseUserSearchDialog={handleCloseUserSearchDialog}
      />

      <SignumGeneralDialog
        show={showCategoryProtocolReports}
        setShow={setShowCategoryProtocolReports}
        onHide={() => setShowCategoryProtocolReports && setShowCategoryProtocolReports(false)}
        dialogStyle={{ boxShadow: "none", width: "100vw", height: "100vh" }}
      >
        {showCategoryProtocolReports && <CategoryProtocolReport01 />}
      </SignumGeneralDialog>
      <SignumGeneralDialog
        show={showSpaceListReports}
        setShow={setShowSpaceListReports}
        onHide={() => setShowSpaceListReports && setShowSpaceListReports(false)}
        dialogStyle={{ boxShadow: "none", width: "100vw", height: "100vh" }}
      >
        {showSpaceListReports && <SpaceReport01 />}
      </SignumGeneralDialog>
    </div>
  );
}
