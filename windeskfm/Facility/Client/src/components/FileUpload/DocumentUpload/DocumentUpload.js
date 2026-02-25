import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { FileUpload } from "primereact/fileupload";
import { TreeSelect } from "primereact/treeselect";
import React, { useRef } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import useToast from "../../../hooks/useToast";
import ClassificationsService from "../../../services/classifications";
import DocumentItem from "./DocumentItem";

const DocumentUploadComponent = ({
  value,
  onChange,
  uploadFiles,
  deleteFiles,
  setDeleteFiles,
  label,
  setUploadFiles,
  confirmDia = false,
  typeStatus,
  deleteToastShow = false,
}) => {
  const uploadRef = useRef(null);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const auth = useAppSelector((state) => state.auth);
  const [docTypes, setDocTypes] = React.useState([]);

  const fixNodes = (nodes) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
    }
  };

  React.useEffect(() => {
    if (uploadRef?.current) {
      if (uploadFiles[label]) {
        uploadRef?.current?.setState({
          files: uploadFiles[label].map((item) => item.file),
        });
      }
    }
    ClassificationsService.findAllActiveByLabel({
      realm: auth.auth.realm,
      label: "FacilityDocTypes",
      language: "en",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
      fixNodes(temp);
      temp[0].selectable = false;
      setDocTypes(temp);
    });
  }, [auth.auth.realm]);

  const itemTemplate = (file, props) => {
    const item = uploadFiles[label] ? uploadFiles[label].find((f, i) => i === props.index) : null;
    return (
      <div className="flex align-items-center flex-wrap">
        <div className="flex align-items-center" style={{ width: "40%" }}>
          <span className="flex flex-column text-left ml-3">{file.name}</span>
        </div>
        {/* <Button
          type="button"
          disabled={
            item ? item.main : false 
              
          }
          icon="pi pi-bookmark-fill"
          className={
            "p-button-outlined p-button-rounded ml-auto" +
            (item ? item.main ? " p-button-success" : "" : "")
          }
          onClick={() => SetMain(file.objectURL)}
        /> */}
        {typeStatus ? (
          <TreeSelect
            value={item ? item.type : null}
            options={docTypes}
            onChange={(e) => SetDocType(props.index, e.value, false)}
            placeholder={t("Select a Document Type")}
          />
        ) : null}

        <Button
          type="button"
          icon="pi pi-times"
          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
          onClick={() => props.onRemove()}
        />
      </div>
    );
  };

  const accept = (index) => {
    setDeleteFiles((prev) => [...prev, value[index]]);
    let temp = value.filter((_, i) => i !== index);
    if (temp.length === 1) {
      temp[0].main = true;
    }
    onChange(temp);
    !deleteToastShow &&
      toast?.current?.show({
        severity: "success",
        summary: t("Deleted"),
        detail: t("You have accepted"),
        life: 3000,
      });
  };

  const Delete = (index) => {
    confirmDialog({
      message: t("Are you sure you want to proceed?"),
      header: t("Confirmation"),
      icon: "pi pi-exclamation-triangle",
      accept: () => accept(index),
    });
  };
  // 8.7.2
  const SetDocType = (id, data, ok = true) => {
    setUploadFiles((prev) => ({
      ...prev,
      [label]: prev[label]
        ? prev[label].map((item, index) => {
            if (index === id) {
              item.type = data;
            }
            return item;
          })
        : [],
    }));
    if (ok && value) {
      value.map((item, i) => {
        if (i === id) {
          item.type = data;
        }
        return item;
      });
    }
  };

  const headerTemplate = (options) => {
    const { className, chooseButton, cancelButton } = options;

    return (
      <div
        className={className}
        style={{
          backgroundColor: "transparent",
          display: "flex",
          alignItems: "center",
        }}
      >
        {chooseButton}
        {cancelButton}
      </div>
    );
  };

  const onSelect = (e) => {
    let tempFiles = [];
    for (let i = 0; i < e.files.length; i++) {
      tempFiles.push({ file: e.files[i], type: "", isImage: false });
    }
    setUploadFiles((prev) => {
      if (prev[label]) {
        return {
          ...prev,
          // [label]: [...prev[label], ...tempFiles],
          [label]: [...tempFiles],
          // WareHouseForm ve CreateSpareForm componentlerinde kullanılan document
          // ve image eklemede mükerrer dosya sorununu bununla çözdüm.
          //  Kullaılan başka bir alanda sorunla karşılaşırsak bu şki dosyaya prop ekleyip koşul koyarak burayı ayırabiliriz.
        };
      } else {
        return {
          ...prev,
          [label]: [...tempFiles],
        };
      }
    });
  };

  const onRemove = (e) => {
    setUploadFiles((prev) => ({
      ...prev,
      [label]: prev[label].filter((i) => i.file.objectURL !== e.file.objectURL),
    }));
  };

  const onClear = (e) => {
    setUploadFiles((prev) => ({ ...prev, [label]: [] }));
  };

  return (
    <div className="p-5">
      {confirmDia && <ConfirmDialog />}
      <div className="card">
        <FileUpload
          name="demo[]"
          headerTemplate={headerTemplate}
          customUpload={true}
          accept="application/pdf"
          itemTemplate={itemTemplate}
          multiple
          maxFileSize={10000000}
          onRemove={onRemove}
          onClear={onClear}
          onSelect={onSelect}
          ref={uploadRef}
          emptyTemplate={<p className="m-0">{t("Drag and drop files here to upload.")}</p>}
          chooseLabel={t("Choose")}
          cancelLabel={t("Cancel")}
          invalidFileSizeMessageSummary={""}
          invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
        />
      </div>
      <div className="card p-5">
        {value &&
          value.map((item, index) => (
            <DocumentItem
              key={index}
              name={item.name}
              docTypes={docTypes}
              url={item.url}
              type={item.type}
              deleteFunc={() => Delete(index)}
              SetDocType={(data) => SetDocType(index, data)}
              typeStatus={typeStatus}
            />
          ))}
      </div>
    </div>
  );
};

export default DocumentUploadComponent;
