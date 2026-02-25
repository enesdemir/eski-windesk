import React, { useEffect, useMemo, useRef, useState } from "react";
import { Sidebar } from "primereact/sidebar";
import { Badge } from "primereact/badge";
import { TabView, TabPanel } from "primereact/tabview";
import { Paginator, PaginatorPageChangeEvent } from "primereact/paginator";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { confirmDialog } from "primereact/confirmdialog";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import NotificationService from "@/services/notification";
import { NotificationStatus } from "@/Enums/Notification/notification.enum";
import moment from "moment/min/moment-with-locales";
import "moment/locale/tr";
import { SignumLoading } from "../SignumComponents";
import { Tag } from "primereact/tag";
import { useSocket } from "@/socket/socket.provider";
import { sendBrowserNotification } from "@/utils/sendBrowserNotification";
import { useAppSelector } from "@/app/hook";
import useToast from "@hooks/useToast";

import "./NotificationPanel.css";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { MenuRole } from "@/Enums/User/user.enum";
import SiteEndUserAnnouncement from "@/pages/SiteEndUserPages/SiteEndUserAnnouncement";

interface Notification {
  _id: string;
  name: string;
  description: string;
  created_at: string;
  type: string;
  is_read: boolean;
  payload: any;
}

const NotificationPanel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showNotification, setShowNotification] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [bellUnreadCount, setBellUnreadCount] = useState(0);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const [lazyParams, setLazyParams] = useState({
    page: 0,
    rows: 7,
    status: NotificationStatus.UNREAD,
  });
  const [loading, setLoading] = useState(true);

  const auth = useAppSelector((state) => state.auth);
  const siteEndUserHeader = useFeatureFlag("site_end_user_header");
  const userRealmRoles = auth?.auth?.realmRoles || [];
  const userRoles = useMemo(() => userRealmRoles.concat(auth?.auth?.roles || []), [auth]);
  const roles = new Set(userRoles ?? []);
  const isEndUser = roles.has(MenuRole.EndUser);
  const isAdmin = roles.has(MenuRole.Admin) || roles.has(MenuRole.SystemAdmin);
  const endUserButNotAdmin = isEndUser && !isAdmin;
  const showNotificationCmms = !siteEndUserHeader || !endUserButNotAdmin;

  const { siteUid } = useParams();

  const configRef = useRef<any>(null);

  const getNotifications = async () => {
    setLoading(true);
    await NotificationService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      status: lazyParams.status,
    }).then((response) => {
      setNotifications(response.data.notifications);
      setTotalCount(response.data.totalCount);
      if (lazyParams.status === NotificationStatus.UNREAD) {
        setUnreadCount(response.data.totalCount);
        setBellUnreadCount(response.data.totalCount);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    getNotifications();
  }, [lazyParams]);

  const onPageChange = (event: PaginatorPageChangeEvent) => {
    setLazyParams({ ...lazyParams, page: event.page });
  };

  const tabChange = (event: any) => {
    setActiveIndex(event.index);
    if (event.index === 0) {
      setLazyParams({
        page: 0,
        rows: 7,
        status: NotificationStatus.UNREAD,
      });
    } else {
      setLazyParams({
        page: 0,
        rows: 7,
        status: NotificationStatus.ALL,
      });
    }
  };

  const confirmDelete = (id: string) => {
    confirmDialog({
      message: t("Are you sure you want to delete this notification?"),
      header: t("Delete Confirmation"),
      icon: "pi pi-exclamation-triangle",
      acceptLabel: t("Yes"),
      rejectLabel: t("No"),
      accept: () => deleteNotification(id),
    });
  };

  const deleteNotification = async (id: string) => {
    setLoading(true);
    await NotificationService.remove(id).then(() => {
      getNotifications();
    });
  };

  const handleReadToUnread = async (id: string) => {
    await NotificationService.update(id, { is_read: false }).then((res) => {
      console.log("res", res);

      setNotifications((prev) => {
        return prev.map((notification) => {
          if (notification._id === id) {
            return { ...notification, is_read: res.data.is_read };
          }
          return notification;
        });
      });
      setBellUnreadCount((prev) => prev + 1);
    });
  };

  const handleUnreadToRead = async (id: string) => {
    await NotificationService.update(id, { is_read: true }).then((res) => {
      setNotifications((prev) => {
        return prev.map((notification) => {
          if (notification._id === id) {
            return { ...notification, is_read: res.data.is_read };
          }
          return notification;
        });
      });
      setBellUnreadCount((prev) => prev - 1);
    });
  };

  const { connected, socketController } = useSocket();

  useEffect(() => {
    if (connected && socketController) {
      socketController.socket?.on("notification", (data: any) => {
        getNotifications();
        toast?.current?.show({
          severity: "info",
          summary: data.name,
          detail: data.description,
          life: 3000,
        });
        sendBrowserNotification(data.name, {
          body: data.description,
        });
      });
    }

    return () => {
      socketController?.socket?.off("notification");
    };
  }, [connected, socketController]);

  const paginationTemplate = {
    layout: "RowsPerPageDropdown CurrentPageReport PrevPageLink NextPageLink",

    CurrentPageReport: (options: any) => {
      return (
        <span
          style={{
            color: "var(--text-color)",
            userSelect: "none",
            width: "120px",
            textAlign: "center",
          }}
        >
          {options.first} - {options.last} of {options.totalRecords}
        </span>
      );
    },
  };

  const redirect = (notification: Notification) => {
    if (notification?.type === "Task") {
      setShowNotification(false);

      if (notification.payload.task.templatedBy === "Issue001") {
        navigate(`/help-desk?taskId=${notification?.payload?.task?.id}`);
      } else {
        navigate(`/task-list/${notification.payload.task.templatedBy}?taskId=${notification?.payload?.task?.id}`);
      }
    }
  };

  return (
    <>
      <div className="flex gap-2 justify-content-center">
        <a
          style={{ cursor: "pointer" }}
          onClick={() => {
            setShowNotification(true);
          }}
        >
          <i className="pi pi-bell p-overlay-badge" style={{ fontSize: "1.5rem", marginTop: "3px", color: "#828299" }}>
            {bellUnreadCount > 0 && <Badge value={bellUnreadCount} severity="danger" />}
          </i>
        </a>
      </div>
      <Sidebar
        visible={showNotification}
        position="right"
        onHide={() => setShowNotification(false)}
        style={{ width: "30em" }}
        showCloseIcon={false}
        hidden={false}
        className="notification-panel"
      >
        {!showNotificationCmms ? (
          <>
            <div className="flex justify-content-end gap-1 pt-3">
              <Button
                icon="pi pi-times"
                rounded
                text
                severity="danger"
                aria-label="Cancel"
                onClick={() => setShowNotification(false)}
              />
            </div>
            <div className="">
              <h4>{t("Announcements")}</h4>
              <SiteEndUserAnnouncement siteUid={siteUid || ""} />
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-content-end gap-1 pt-3">
              <Button
                icon="pi pi-cog"
                rounded
                text
                severity="secondary"
                aria-label="Cancel"
                onClick={(event) => configRef.current.toggle(event)}
              />
              <Menu
                className="notification-settings-menu"
                model={[
                  {
                    label: t("Mark all as read"),
                    icon: "pi pi-check",
                    command: () => {
                      confirmDialog({
                        message: t("Are you sure you want to mark all notifications as read?"),
                        header: t("Confirmation"),
                        icon: "pi pi-exclamation-triangle",
                        acceptLabel: t("Yes"),
                        rejectLabel: t("No"),
                        accept: () => {
                          NotificationService.readAll().then(() => {
                            getNotifications();
                          });
                        },
                      });
                    },
                  },
                  {
                    label: t("Delete all"),
                    icon: "pi pi-trash",
                    command: () => {
                      confirmDialog({
                        message: t("Are you sure you want to delete all notifications?"),
                        header: t("Delete Confirmation"),
                        icon: "pi pi-exclamation-triangle",
                        acceptLabel: t("Yes"),
                        rejectLabel: t("No"),
                        accept: () => {
                          NotificationService.removeAll().then(() => {
                            getNotifications();
                          });
                        },
                      });
                    },
                  },
                ]}
                popup
                ref={configRef}
                id="popup_menu_right"
                popupAlignment="right"
              />
              <Button
                icon="pi pi-times"
                rounded
                text
                severity="danger"
                aria-label="Cancel"
                onClick={() => setShowNotification(false)}
              />
            </div>

            <TabView activeIndex={activeIndex} onTabChange={tabChange}>
              <TabPanel header={t("Unread")}>
                {loading ? (
                  <SignumLoading />
                ) : (
                  notifications?.map((notification) => (
                    <div key={notification?._id} className={`notification-item`}>
                      <div
                        className={`flex justify-content-between ${notification.is_read ? "read" : "unread"}`}
                        onClick={() => {
                          if (!notification.is_read) {
                            handleUnreadToRead(notification._id);
                          }
                        }}
                      >
                        <div>
                          <div>
                            <strong>{notification?.name}</strong>
                          </div>
                          <div className="p-text-light">
                            {language === "tr"
                              ? moment(notification?.created_at).locale("tr").fromNow()
                              : moment(notification?.created_at).fromNow()}
                            - {notification?.type}
                          </div>
                          {notification?.description && <div className="p-mb-2">{notification?.description}</div>}
                        </div>
                        <Button
                          icon="pi pi-times"
                          rounded
                          text
                          severity="danger"
                          aria-label="Cancel"
                          onClick={() => confirmDelete(notification._id)}
                        />
                      </div>
                      {notification.is_read && (
                        <div
                          className="flex justify-content-between"
                          style={{
                            padding: "0 10px",
                          }}
                        >
                          <div className="flex align-items-center">
                            <Tag
                              className="cursor-pointer"
                              severity="info"
                              onClick={() => {
                                handleReadToUnread(notification._id);
                              }}
                              value={t("Mark as unread")}
                            ></Tag>
                          </div>
                          {/* <div>
                        <Button
                          icon="pi pi-arrow-up-right"
                          rounded
                          text
                          aria-label="Cancel"
                          onClick={() => redirect(notification)}
                        />
                      </div> */}
                        </div>
                      )}
                    </div>
                  ))
                )}
                {unreadCount > 0 ? (
                  <Paginator
                    first={lazyParams.page * lazyParams.rows}
                    rows={lazyParams.rows}
                    totalRecords={unreadCount}
                    onPageChange={onPageChange}
                    template={paginationTemplate}
                  />
                ) : (
                  <div className="flex justify-content-center p-4">{t("No unread notifications")}</div>
                )}
              </TabPanel>
              <TabPanel header={t("All")}>
                {loading ? (
                  <SignumLoading />
                ) : (
                  notifications?.map((notification) => (
                    <div key={notification?._id} className={`notification-item`}>
                      <div
                        className={`flex justify-content-between ${notification.is_read ? "read" : "unread"}`}
                        onClick={() => {
                          if (!notification.is_read) {
                            handleUnreadToRead(notification._id);
                          }
                        }}
                      >
                        <div>
                          <div>
                            <strong>{notification?.name}</strong>
                          </div>
                          <div className="p-text-light">
                            {language === "tr"
                              ? moment(notification?.created_at).locale("tr").fromNow()
                              : moment(notification?.created_at).fromNow()}{" "}
                            - {notification?.type}
                          </div>
                          {notification?.description && <div className="p-mb-2">{notification?.description}</div>}
                        </div>
                        <Button
                          icon="pi pi-times"
                          rounded
                          text
                          severity="danger"
                          aria-label="Cancel"
                          onClick={() => confirmDelete(notification._id)}
                        />
                      </div>
                      {notification.is_read && (
                        <div
                          className="flex justify-content-between"
                          style={{
                            padding: "0 10px",
                          }}
                        >
                          <div className="flex align-items-center">
                            <Tag
                              className="cursor-pointer"
                              severity="info"
                              onClick={() => {
                                handleReadToUnread(notification._id);
                              }}
                              value={t("Mark as unread")}
                            ></Tag>
                          </div>
                          <div>
                            <Button
                              icon="pi pi-arrow-up-right"
                              rounded
                              text
                              aria-label="Cancel"
                              onClick={() => redirect(notification)}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
                {totalCount > 0 ? (
                  <Paginator
                    first={lazyParams.page * lazyParams.rows}
                    rows={lazyParams.rows}
                    totalRecords={totalCount}
                    onPageChange={onPageChange}
                    template={paginationTemplate}
                  />
                ) : (
                  <div className="flex justify-content-center p-4">{t("No notifications")}</div>
                )}
              </TabPanel>
            </TabView>
          </>
        )}
      </Sidebar>
    </>
  );
};

export default NotificationPanel;
