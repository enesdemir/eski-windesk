import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Toolbar } from "primereact/toolbar";
import { Calendar } from "primereact/calendar";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAppSelector } from "@/app/hook";
import { useState } from "react";
import ComponentPage from "@/pages/WorkSpaces/WorkOrder/Task/components/FormMaterials/Components/ComponentPage";
import { InputMask } from "primereact/inputmask";
import IssueRequestTypeFullTextSearch from "./IssueRequestTypeFullTextSearch";
import SpaceFullTextSearch from "./SpaceFullTextSearch";
import { useCreateCallsMutation } from "@/graphql/mutations/workorder/call.mutation.general.hooks";
import { CallDirection, CallStatus, Channel, ResultCode } from "@/graphql/types/workorder.generalTypes.d";
import moment from "moment";
import { convertServerLocalDateTime } from "@/utils/timezone.utils";
import useToast from "@/hooks/useToast";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { Tag } from "primereact/tag";
import TaskService from "@/services/workspace";
import { Accordion, AccordionTab } from "primereact/accordion";
import { RadioButton, RadioButtonChangeEvent } from "primereact/radiobutton";
import { useSocketListener } from "@/socket/useSocketListener";
import { SignumConfirmDialog } from "@components/SignumComponents";

interface Params {
  // callUserReferenceId: string;
  // issuePreData: any[];
  // setIssuePreData: (data: any[]) => void;
  // handleResetCallerUser?: () => void;
  // currentCallUid: string;
  // setCurrentCallUid: React.Dispatch<React.SetStateAction<string>>;
}

export const CallWelcomeScreen = (
  {
    // callUserReferenceId,
    // issuePreData,
    // setIssuePreData,
    // handleResetCallerUser,
    // currentCallUid,
    // setCurrentCallUid,
  }: Params,
) => {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const { toast } = useToast();

  useSocketListener("call", (test: any) => console.log("TEST", test));

  const authUser = useAppSelector((state) => state?.auth?.auth?.id);

  const authUserInfo = useAppSelector((state) => state?.auth?.auth?.firstName + " " + state?.auth?.auth?.lastName);

  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );

  return (
    <div className="case-record-card card">
      <div className="flex flex-column h-full align-items-center ">
        <div style={{ fontSize: "2rem", fontWeight: 600, marginBottom: 12, color: "#2e7d32" }}>
         {t("Welcome")} {authUserInfo}
        </div>
        <Divider />
        <img
          src="/images/call-center-customer-service.jpeg"
          alt="call center"
          width={120}
          style={{ marginBottom: 24, objectFit: "cover", borderRadius: 12 }}
        />
        <div style={{ fontSize: "1.15rem", color: "#555", marginBottom: 8 }}>
          {t("There is no call at the moment. Waiting for a new call as an operator...")}
        </div>
      </div>
    </div>
  );
};
