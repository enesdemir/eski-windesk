import React, { forwardRef, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Toolbar } from "primereact/toolbar";
import { Card } from "primereact/card";

import useToast from "@/hooks/useToast";
import OnlineUsersService from "@/services/onlineUsers";
import { useGetUserQuery } from "@/graphql/queries/user/userMain.gueries.general.hooks";



interface User {
  uid: string;
  firstName: string;
  lastName: string;
  username: string;
  referenceId: string;
}

interface EnrichedOnlineUser {
  userId: string;
  username: string;
  firstName: string;
  lastName: string;
  connectionCount: number;
  connectionTime: string;
  tabId: string;
  socketId: string;
  connected: boolean;
}

interface Params {
  children?: any;
  isToolbarActive?: boolean;
}

export const OnlineUsersTable = forwardRef(({ children }: Params, ref: React.Ref<any>) => {
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null,
    sortOrder: 1,
    filters: {},
  });

  const dtRef = useRef<any>(null);
  const [onlineUsersData, setOnlineUsersData] = useState<EnrichedOnlineUser[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [userCounts, setUserCounts] = useState(0);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  // GraphQL query for users
  const { data: usersData, refetch: refetchUsers } = useGetUserQuery({
    skip: true, // We'll call it manually when we have referenceIds
  });

  const getOnlineUsers = async () => {
    setLoading(true);
    try {
      const response = await OnlineUsersService.getOnlineUsers();
      
      const { onlineUsers = [], socketsByUser = {}, userConnectionCounts = {} } = response || {};
      
      if (onlineUsers.length > 0) {
        // Fetch user data using GraphQL with referenceId_in
        const { data: userData } = await refetchUsers({
          where: {},
          parentOfUsersWhere2: {
            referenceId_IN: onlineUsers,
          },
        });

        if (userData?.users) {
          // Create a map of referenceId to user data for quick lookup
          const userMap = new Map<string, User>();
          userData.users.forEach(userContainer => {
            userContainer.parentOfUsers?.forEach(user => {
              if (user.referenceId) {
                userMap.set(user.referenceId, user as User);
              }
            });
          });

          // Create enriched data from socketsByUser - one row per user
          const enrichedData: EnrichedOnlineUser[] = [];
          
          // Iterate through each user and create one row per user
          Object.entries(socketsByUser).forEach(([userId, sockets]) => {
            const userData = userMap.get(userId);
            
            // Get the most recent connection time
            const mostRecentSocket = sockets.reduce((latest, current) => {
              return new Date(current.connectionTime) > new Date(latest.connectionTime) ? current : latest;
            });
            
            // Check if user has any connected sockets
            const hasConnectedSocket = sockets.some(socket => socket.connected);
            
            // Create one row for this user
            enrichedData.push({
              userId: userId,
              username: userData?.username || 'Unknown',
              firstName: userData?.firstName || 'Unknown',
              lastName: userData?.lastName || 'Unknown',
              connectionCount: userConnectionCounts[userId] || 0,
              connectionTime: mostRecentSocket.connectionTime,
              tabId: sockets.map(s => s.tabId).join(', '), // Show all tab IDs
              socketId: sockets.map(s => s.socketId).join(', '), // Show all socket IDs
              connected: hasConnectedSocket,
            });
          });

          setOnlineUsersData(enrichedData);
          setUserCounts(enrichedData.length);
        } else {
          setOnlineUsersData([]);
          setUserCounts(0);
        }
      } else {
        setOnlineUsersData([]);
        setUserCounts(0);
      }
    } catch (error: any) {
      console.error('Error fetching online users:', error);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : error.message,
        life: 3000,
      });
      setOnlineUsersData([]);
      setUserCounts(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOnlineUsers();
    // Set up polling to refresh data every 30 seconds
    const interval = setInterval(getOnlineUsers, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const countTemplate = () => {
    const usersString = t("Showing {first} to {last} of {totalRecords} records");
    return loading === true ? "Loading..." : usersString;
  };

  const handleRefresh = () => {
    getOnlineUsers();
  };

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }
    getOnlineUsers();
  };

  const connectionTimeTemplate = (rowData: EnrichedOnlineUser) => {
    const date = new Date(rowData.connectionTime);
    return date.toLocaleString();
  };

  const connectionCountTemplate = (rowData: EnrichedOnlineUser) => {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        <span className="p-tag p-tag-info">{rowData.connectionCount}</span>
      </div>
    );
  };

  const statusTemplate = (rowData: EnrichedOnlineUser) => {
    const circle = rowData.connected ? (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div
          style={{ backgroundColor: "#689F38", width: "30px", height: "30px", borderRadius: "50%" }}
        />
      </div>
    ) : (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ backgroundColor: "red", width: "30px", height: "30px", borderRadius: "50%" }} />
      </div>
    );

    return <div>{circle}</div>;
  };

  const startContent = (
    <Button 
      label={t("Refresh")} 
      icon="pi pi-refresh" 
      onClick={handleRefresh}
      className="mr-2"
    />
  );

  return (
    <>
      <Toolbar start={startContent} />

      <div className="grid crud-demo">
        <div className="col-12">
          <Card title={t("Online Users List")}>
            <DataTable
              value={onlineUsersData}
              rows={lazyParams.rows}
              loading={loading}
              onPage={onPage}
              onSort={onSort}
              first={lazyParams.first}
              totalRecords={userCounts}
              sortField={lazyParams.sortField || undefined}
              sortOrder={lazyParams.sortOrder as 0 | 1 | -1 | null | undefined}
              currentPageReportTemplate={countTemplate()}
              ref={dtRef}
              paginator
              rowsPerPageOptions={[10, 25, 50]}
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
              dataKey="userId"
              filterDisplay="row"
              emptyMessage={t("No online users found")}
            >
              <Column 
                field="username" 
                header={t("User Name")} 
                sortable 
                filter 
                filterMatchMode={FilterMatchMode.CONTAINS}
              />
              <Column 
                field="firstName" 
                header={t("First Name")} 
                sortable 
                filter 
                filterMatchMode={FilterMatchMode.CONTAINS}
              />
              <Column 
                field="lastName" 
                header={t("Last Name")} 
                sortable 
                filter 
                filterMatchMode={FilterMatchMode.CONTAINS}
              />
              <Column 
                field="connectionCount" 
                header={t("Active Connections")} 
                sortable 
                body={connectionCountTemplate}
                style={{ textAlign: 'center' }}
              />
              <Column 
                field="connectionTime" 
                header={t("Most Recent Connection")} 
                sortable 
                body={connectionTimeTemplate}
              />
              <Column 
                field="tabId" 
                header={t("Tab IDs")} 
                sortable 
                filter 
                filterMatchMode={FilterMatchMode.CONTAINS}
              />
              <Column 
                field="socketId" 
                header={t("Socket IDs")} 
                sortable 
                filter 
                filterMatchMode={FilterMatchMode.CONTAINS}
              />
              <Column 
                field="connected" 
                header={t("Status")} 
                sortable 
                body={statusTemplate}
                style={{ textAlign: 'center' }}
              />
              {children}
            </DataTable>
          </Card>
        </div>
      </div>
    </>
  );
});

OnlineUsersTable.displayName = "OnlineUsersTable";