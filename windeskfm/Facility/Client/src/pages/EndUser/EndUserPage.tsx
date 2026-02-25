import React, { useState } from "react";
import { Tooltip } from "primereact/tooltip";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { TabPanel, TabView } from "primereact/tabview";
import { HelpAnimation } from "@/animations/Help.animation";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { useTranslation } from "react-i18next";

import Chat from "./components/chat/page";
import AnnouncementCarousel from "./components/AnnouncementCarousel";
import EndUserIssueTables from "./components/EndUserIssueTables";
import EndUserIssueCreateBar from "./components/EndUserIssueCreateBar";
import ChatProvider from "./components/chat/context/chatcontext";
import EndUserCallsTable from "./components/callList/EndUserCallsTable";
import MyComplaintsTable from "./components/complaintList/MyComplaintsTable";
import { MyApprovalTable } from "./components/approvalList/MyApprovalTable";

const EndUserPage: React.FC = () => {
  const { t } = useTranslation(["common"]);
  const [refreshIssues, setRefreshIssues] = useState<boolean>(false);
  const [chatShow, setChatShow] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const contactChatRef = React.createRef<any>();
  const endUserCallsTableRef = React.useRef<any>();
  const chatbotFeatureFlag = useFeatureFlag("helpdesk_chatbot");
  const callCenterFlag = useFeatureFlag("call_center_enable");

  const handleRefreshIssues = () => {
    setRefreshIssues(true);
  };

  const handleSetRefreshStatus = (status: boolean) => {
    setRefreshIssues(status);
  };

  // const checkRefetchStatus = () => {
  //   return refreshIssues
  // }

  const openChat = () => {
    if (!chatbotFeatureFlag) return;
    if (contactChatRef.current) {
      contactChatRef.current.style.transform = "translateY(110px)";

      setTimeout(() => {
        contactChatRef.current.style.display = "none";
        setChatShow(true);
      }, 250);
    }
  };

  const closeChat = () => {
    setChatShow(false);
    if (contactChatRef.current) {
      contactChatRef.current.style.display = "block";
      setTimeout(() => {
        contactChatRef.current.style.transform = "translateY(0)";
      }, 100);
    }
  };

  return (
    <>
      {chatbotFeatureFlag ? (
        <>
          <div
            style={{
              position: "fixed",
              right: "25px",
              bottom: "0px",
              height: "85px",
              overflow: "hidden",
              padding: "10px",
              zIndex: 999,
            }}
          >
            <Button
              onClick={openChat}
              icon="pi pi-comment"
              rounded
              aria-label="contact"
              ref={contactChatRef}
              style={{ width: "50px", height: "50px", overflow: "hidden", transition: "transform 0.5s ease-in-out" }}
            />
          </div>
          <Dialog
            visible={chatShow}
            position="bottom"
            contentStyle={{ overflow: "hidden" }}
            style={{ width: "30%", height: "90vh", bottom: "0", right: "0", position: "fixed" }}
            baseZIndex={1000000}
            draggable={false}
            resizable={false}
            modal={false}
            onHide={closeChat}
          >
            <ChatProvider>
              <Chat />
            </ChatProvider>
          </Dialog>
        </>
      ) : null}
      <div className="grid">
        <div className="grid col-10 h-10rem">
          <div className="col-10  align-content-center">
            <EndUserIssueCreateBar
              handleRefreshIssues={handleRefreshIssues}
              callRefetch={() => endUserCallsTableRef.current?.callRefetch()}
            />
          </div>
          <div className="col-2">
            <Tooltip target=".help-animation" className="bg-blue-300 border-round-xl" />
            {chatbotFeatureFlag && <HelpAnimation onClick={openChat} />}
          </div>
          <div className="col-12">
            {callCenterFlag ? (
              // <EndUserCallsTable ref={endUserCallsTableRef} />
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  header={
                    <span className="tab-tooltip" data-pr-tooltip={t("Call Title")}>
                      {t("My Calls")}
                    </span>
                  }
                >
                  <EndUserCallsTable ref={endUserCallsTableRef} />
                </TabPanel>
                <TabPanel
                  header={
                    <span className="tab-tooltip" data-pr-tooltip={t("Complaint Title")}>
                      {t("My Complaints")}
                    </span>
                  }
                >
                  <MyComplaintsTable ref={endUserCallsTableRef} />
                </TabPanel>
                <TabPanel
                  header={
                    <span className="tab-tooltip" data-pr-tooltip={t("Approval Title")}>
                      {t("My Approvals")}
                    </span>
                  }
                >
                  <MyApprovalTable />
                </TabPanel>
              </TabView>
            ) : (
              <EndUserIssueTables refetchTableData={refreshIssues} handleSetRefetchTableData={handleSetRefreshStatus} />
            )}
          </div>
        </div>
        <AnnouncementCarousel containerClassName="col-2" />
      </div>
    </>
  );
};

export default EndUserPage;
