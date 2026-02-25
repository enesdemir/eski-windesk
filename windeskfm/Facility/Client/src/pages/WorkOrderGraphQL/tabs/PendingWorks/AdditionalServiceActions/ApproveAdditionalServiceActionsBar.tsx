import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AddFileActions } from "../../MyWorks/CommonActions/AddFileActions";
import { AddNoteActions } from "../../MyWorks/CommonActions/AddNoteActions";
import { ChangeSlaExtendedTimeActions } from "../../MyWorks/CommonActions/ChangeSlaExtendedTimeActions";
import "../../../styles/ActionsBar.css";

interface Params {
  task: any;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ApproveAdditionalServiceActionsBar = ({ task, setShouldRefetch }: Params) => {
  const [changeSlaExtendedTimeShow, setChangeSlaExtendedTimeShow] = useState(false);
  const [addFileShow, setAddFileShow] = useState(false);
  const [addNoteShow, setAddNoteShow] = useState(false);
  const { t } = useTranslation(["common"]);

  return (
    <div>
      {task?.currentState?.isSubSlaTimeExtentionState && (
        <div className="field col-12 md:col-12 mt-4">
          <h6 style={{ marginBottom: "0.5em" }}> {t("Requested Extension")}</h6>

          <span>{task?.slaExtendedTime} (d:hh:mm)</span>

          <h6 style={{ marginBottom: "0.5em" }}>{t("Delivered Extension")}</h6>

          <span>{task?.slaDeliveredTime ? task?.slaDeliveredTime + " (d:hh:mm)" : "-"}</span>
        </div>
      )}
      <div className="actions-bar-list">
        <ul>
          {task?.currentState?.isSubSlaTimeExtentionState && (
            <li
              onClick={() => {
                setChangeSlaExtendedTimeShow(true);
              }}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div
                  className={`col list-contents ${task?.currentState?.isSubSlaTimeExtentionState === false ? "first" : ""}`}
                >
                  <span>{t("Change Extention")}</span>
                </div>
              </div>
            </li>
          )}
          <li
            onClick={() => {
              setAddFileShow(true);
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents first">
                <span>{t("Add Document")}</span>
              </div>
            </div>
          </li>
          <li
            onClick={() => {
              setAddNoteShow(true);
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents last">
                <span>{t("Add Note")}</span>
              </div>
            </div>
          </li>
        </ul>
      </div>
      <AddFileActions
        show={addFileShow}
        setShow={setAddFileShow}
        task={task}
      />
      <AddNoteActions
        show={addNoteShow}
        setShow={setAddNoteShow}
        task={task}
        setShouldRefetch={setShouldRefetch}
      />
      <ChangeSlaExtendedTimeActions
        show={changeSlaExtendedTimeShow}
        setShow={setChangeSlaExtendedTimeShow}
        task={task}
        setShouldRefetch={setShouldRefetch}
      />
    </div>
  );
};
