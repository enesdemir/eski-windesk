import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Chip } from "primereact/chip";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { Sidebar } from "primereact/sidebar";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import env from '@env'
import useToast from "../../hooks/useToast";
import UserService from "../../services/users";

interface Params {
  visibleLeft: any;
  setVisibleLeft: any;
  auth: any;
}
const UsersListSideBar = ({ visibleLeft, setVisibleLeft, auth }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const dtRef = useRef<any>(null);
  const [usersData, setUsersData] = useState<Node[]>([]);
  const [allNovuUsers, setAllNovuUsers] = useState<Node[]>([]);
  const [novuOnlineUser, setNovuOnlineUser] = useState<Node[]>([]);
  const [novuOfflineUser, setNovuOfflineUser] = useState<Node[]>([]);
  const [onlineUser, setOnlineUser] = useState<Node[]>([]);
  const [offlineUser, setOfflineUser] = useState<Node[]>([]);
  const [onlineUsersCheck, setOnlineUsersCheck] = useState([]);
  const [offlineUsersCheck, setOfflineUsersCheck] = useState<Node[]>([]);
  const [notificationText, setNotificationText] = useState("");
  const [mailText, setMailText] = useState("");
  // const [usersCount, setUsersCount] = useState<number>(0);
  const [allUserLoading, setAllUserLoading] = useState<boolean>(false);
  // const [loadingCount, setLoadingCount] = useState<boolean>(false);
  const [onlineUserFilterValue, setOnlineUserFilterValue] = useState("");
  const [offlineUserFilterValue, setOfflineUserFilterValue] = useState("");
  const [page, setPage] = useState<number>(0);
  // const [usersTotalCount, setUsersTotalCount] = useState<number>(0);

  // const [usersLazyParams, setUsersLazyParams] = useState({
  //   first: 0,
  //   rows: 10,
  //   page: 0,
  //   orderBy: "DESC",
  //   orderByColumn: ["updatedAt"],
  //   sortField: null || undefined,
  //   sortOrder: 1,
  //   filters: {},
  // });

  // const onPageChange = (event: PaginatorPageChangeEvent) => {
  //   setFirst(event.first);
  //   setRows(event.rows);
  //   setPage(event.page);
  //   console.log(event.rows, "event rows")
  // };
  // const onPageChange = (event: any) => {
  //   setUsersLazyParams((prev: any) => ({ ...prev, first: event.first, page: event.page }));
  //   // console.log(usersLazyParams, "event");
  // };

  // console.log(usersLazyParams, "usersLazy params");
  const onOnlineUserChange = (e: any) => {
    let _onlineUsersCheck = [...onlineUsersCheck];
    if (e.checked) _onlineUsersCheck.push(e.value as never);
    else _onlineUsersCheck.splice(_onlineUsersCheck.indexOf(e.value as never), 1);
    setOnlineUsersCheck(_onlineUsersCheck);
  };

  const onOfflineUserChange = (e: any, email: any) => {
    const newOff: any[] = [];
    newOff.push({ id: e.value, email: email });
    let _offlineUsersCheck = [...offlineUsersCheck];

    if (e.checked) {
      _offlineUsersCheck.push(...newOff);
    } else _offlineUsersCheck.splice(_offlineUsersCheck.indexOf(e.value as never), 1);

    setOfflineUsersCheck(_offlineUsersCheck);
  };

  const sendingNotificationSelectedUser = () => {
    const newOnlineUserArray: any[] = [];

    // onlineUsersCheck?.map((item) => {
    //   newOnlineUserArray.push({ id: item });
    // });
    onlineUsersCheck?.forEach((item) => {
      newOnlineUserArray.push({ id: item });
    });
    UserService.sendNotificationsToUser({
      userArray: newOnlineUserArray,
      content: notificationText,
    })
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: "Successful",
          detail: t("Your Notification Has Been Sent"),
          life: 3000,
        });
        setVisibleLeft(false);
        setOnlineUsersCheck([]);
        setOfflineUsersCheck([]);
        setNotificationText("");
        setMailText("");
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const sendingMailSelectedUser = () => {
    const newOfflineUserArray: any[] = offlineUsersCheck;
    UserService.sendNotificationsToUserWithEmail({
      userArray: newOfflineUserArray,
      content: mailText,
    })
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: "Successful",
          detail: t("Your Notification Has Been Sent"),
          life: 3000,
        });
        setVisibleLeft(false);
        setOnlineUsersCheck([]);
        setOfflineUsersCheck([]);
        setMailText("");
        setNotificationText("");
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const getUsers = () => {
    UserService.findAllUsers({
      page: 1,
      limit: 10000,
      orderBy: "ASC",
      orderByColumn: ["username"],
    })
      .then((response) => {
        // console.log(response, "response");
        // const activeUsers = response.data.users.filter((user: any) => {
        //   return user?.enabled === true;
        // });
        setUsersData(response.data.users);
        // console.log(usersData, "dfscdcscdscds");
        // setUsersCount(response?.data?.totalCount);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    getUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);
  // console.log(usersData, "users Data");
  // console.log(allNovuUsers, "all novu users")
  useEffect(() => {
    setAllUserLoading(true);
    // ------- NOVU KULLANICILARI -------
    UserService.getActiveUsers({
      page: 1,
      limit: 10000,
    })
      .then((response) => {
        setAllUserLoading(false);
        setAllNovuUsers(response?.data);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  useEffect(() => {
    setNovuOnlineUser(allNovuUsers?.filter((user: any) => user.isOnline !== false));
    setNovuOfflineUser(allNovuUsers?.filter((user: any) => user.isOnline === false));
  }, [allNovuUsers]);

  useEffect(() => {
    setOnlineUser(
      usersData?.filter((item1: any) => novuOnlineUser?.some((item2: any) => item2.subscriberId === item1.id)),
    );
    setOfflineUser(
      usersData?.filter((item1: any) => novuOfflineUser?.some((item2: any) => item2.subscriberId === item1.id)),
    );
  }, [novuOnlineUser, novuOfflineUser, usersData]);

  const handleOnlineUserSearch = async (event: any) => {
    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      // setLoadingCount(true);
      setAllUserLoading(true);

      UserService.findSearchUsers({
        page: 1,
        limit: 10000,
        orderBy: "ASC",
        searchColumn: "search",
        searchString: _searchKey,
      })
        .then((response) => {
          // setContactCounts(response.data.totalCount);
          // console.log(_searchKey, "userList search key");

          setOnlineUser(
            response.data.users?.filter((item1: any) =>
              novuOnlineUser?.some((item2: any) => item2.subscriberId === item1.id),
            ),
          );
          //   setOnlineUser(response.data.users);
          _searchKey = "";
          setAllUserLoading(false);
          // setLoadingCount(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setAllUserLoading(false);
        });
    }
  };

  const handleOfflineUserSearch = async (event: any) => {
    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      // setLoadingCount(true);
      setAllUserLoading(true);
      UserService.findSearchUsers({
        page: 1,
        limit: 10000,
        orderBy: "ASC",
        searchColumn: "search",
        searchString: _searchKey,
      })
        .then((response) => {
          // setContactCounts(response.data.totalCount);
          setOfflineUser(
            response.data.users?.filter((item1: any) =>
              novuOfflineUser?.some((item2: any) => item2.subscriberId === item1.id),
            ),
          );
          _searchKey = "";
          setAllUserLoading(false);
          // setLoadingCount(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setAllUserLoading(false);
        });
    }
  };

  const onOnlineUserFilterChange = async (e: any) => {
    const value = e.target.value;
    setOnlineUserFilterValue(value);
    if (e.target.value === "") {
      handleOnlineUserSearchReset();
    }
  };

  const onOfflineUserFilterChange = async (e: any) => {
    const value = e.target.value;
    setOfflineUserFilterValue(value);
    if (e.target.value === "") {
      handleOfflineUserSearchReset();
    }
  };

  const handleOnlineUserSearchReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }
    setOnlineUser(
      usersData?.filter((item1: any) => novuOnlineUser?.some((item2: any) => item2.subscriberId === item1.id)),
    );
    setOnlineUserFilterValue("");
    // setLoadingCount(true);
  };

  const handleOfflineUserSearchReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }
    setOfflineUser(
      usersData?.filter((item1: any) => novuOfflineUser?.some((item2: any) => item2.subscriberId === item1.id)),
    );
    setOfflineUserFilterValue("");
    // setLoadingCount(true);
  };

  // console.log(onlineUserFilterValue, "online user filter value");
  const onlineUserSearchField = () => {
    return (
      <>
        <div className="formgrid grid">
          <div className="m-2">
            <span className="p-input-icon-left">
              <i className="pi pi-search" />
              <InputText
                value={onlineUserFilterValue}
                onKeyDown={handleOnlineUserSearch}
                onChange={onOnlineUserFilterChange}
                placeholder={t("Search")}
              />
            </span>
          </div>
        </div>
      </>
    );
  };

  const offlineUserSearchField = () => {
    return (
      <>
        <div className="formgrid grid">
          <div className="m-2">
            <span className="p-input-icon-left">
              <i className="pi pi-search" />
              <InputText
                value={offlineUserFilterValue}
                onKeyDown={handleOfflineUserSearch}
                onChange={onOfflineUserFilterChange}
                placeholder={t("Search")}
              />
            </span>
          </div>
        </div>
      </>
    );
  };

  return (
    <Sidebar
      visible={visibleLeft}
      position="right"
      onHide={() => {
        setVisibleLeft(false);
        setOnlineUsersCheck([]);
        setOfflineUsersCheck([]);
        setNotificationText("");
        setMailText("");
      }}
    >
      <div className="grid">
        <div className="col-12">
          <TabView>
            <TabPanel header={t("Online")}>
              {allUserLoading ? (
                <div className="grid">
                  <ProgressSpinner />
                </div>
              ) : (
                <>
                  <div className="grid w-full">
                    <div className="col">{onlineUserSearchField()}</div>
                  </div>
                  <div className="user-list">
                    {onlineUser?.length ? (
                      onlineUser?.map((aUser: any, u) => (
                        <div className="gap-3" key={u}>
                          <div className="align-items-center mb-2 text-left flex">
                            <Checkbox
                              inputId={aUser.id}
                              name="userName"
                              value={aUser.id}
                              onChange={onOnlineUserChange}
                              checked={onlineUsersCheck.includes(aUser.id as never)}
                            />
                            <Chip
                              label={aUser.firstName + " " + aUser.lastName}
                              image={
                                aUser.imageUrl
                                  ? aUser.imageUrl
                                  : env.PUBLIC_URL + "/assets/demo/images/avatar/user_profile_icon.png"
                              }
                              className="ml-2 text-sm w-full"
                              style={{
                                backgroundColor: "#689f3824",
                              }}
                            />
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="gap-3">
                        <div className="align-items-center mb-2 text-left flex">Kullanıcı Yok</div>
                      </div>
                    )}
                    {/* <Paginator
                      first={usersLazyParams.first}
                      rows={usersLazyParams.rows}
                      totalRecords={usersCount}
                      onPageChange={onPageChange}
                    /> */}
                  </div>

                  <div className="pt-4">
                    {onlineUsersCheck.length ? (
                      <>
                        <InputTextarea
                          value={notificationText}
                          onChange={(e) => setNotificationText(e.target.value)}
                          className="w-full h-6rem"
                        />
                        <Button
                          size="small"
                          label={t("Seçililere Bildirim Gönder")}
                          icon="pi pi-send"
                          iconPos="right"
                          onClick={() => sendingNotificationSelectedUser()}
                          className="w-full p-button"
                        />
                      </>
                    ) : null}
                  </div>
                </>
              )}
            </TabPanel>
            <TabPanel header={t("Offline")}>
              {allUserLoading ? (
                <div className="grid">
                  <ProgressSpinner />
                </div>
              ) : (
                <>
                  <div className="grid w-full">
                    <div className="col">{offlineUserSearchField()}</div>
                  </div>
                  {offlineUser?.length ? (
                    offlineUser?.map((pUser: any, u) => (
                      <div className="gap-3" key={u}>
                        <div className="align-items-center mb-2 text-left flex">
                          <Checkbox
                            inputId={pUser.id}
                            name="userName"
                            value={pUser.id}
                            onChange={(e) => onOfflineUserChange(e, pUser.email)}
                            checked={offlineUsersCheck.some((user: any) => user.id === pUser.id) ? true : false}
                          />
                          <Chip
                            label={pUser.firstName + " " + pUser.lastName}
                            image={
                              pUser.imageUrl
                                ? pUser.imageUrl
                                : env.PUBLIC_URL + "/assets/demo/images/avatar/user_profile_icon.png"
                            }
                            className="ml-2 text-sm w-full"
                            style={{
                              backgroundColor: "#fbd1d157",
                            }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="gap-3">
                      <div className="align-items-center mb-2" style={{ textAlign: "left", display: "flex" }}>
                        Kullanıcı Yok
                      </div>
                    </div>
                  )}
                  {/* <Paginator
                    first={usersLazyParams.first}
                    rows={usersLazyParams.rows}
                    totalRecords={usersCount}
                    onPageChange={onPageChange}
                  /> */}
                  <div style={{ paddingTop: "20px" }}>
                    {offlineUsersCheck.length ? (
                      <>
                        <InputTextarea
                          value={mailText}
                          onChange={(e) => setMailText(e.target.value)}
                          className="w-full h-6rem"
                        />
                        <Button
                          label={t("Seçililere Mail Gönder")}
                          icon="pi pi-send"
                          iconPos="right"
                          onClick={() => sendingMailSelectedUser()}
                          className="w-full p-button"
                        />
                      </>
                    ) : null}
                  </div>
                </>
              )}
            </TabPanel>
          </TabView>
        </div>
      </div>
    </Sidebar>
  );
};
export default UsersListSideBar;
