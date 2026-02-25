import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { FileUpload } from "primereact/fileupload";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import ComponentService from "../../../services/components";
import ImageItem from "./ImageItem";

const ImageUploadComponent = ({
  value,
  onChange,
  uploadFiles,
  deleteFiles,
  setDeleteFiles,
  label,
  setUploadFiles,
  confirmDia = false,
  deleteToastShow = false,
}) => {
  const uploadRef = useRef(null);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [mainSave, setMainSave] = useState(false);

  React.useEffect(() => {
    if (uploadRef.current) {
      if (uploadFiles[label]) {
        uploadRef.current.setState({ files: uploadFiles[label]?.map((item) => item.file) });
      }
    }
  }, []);

  const itemTemplate = (file, props) => {
    const item = uploadFiles[label] ? uploadFiles[label].find((f) => f.file.objectURL === file.objectURL) : null;
    return (
      <div className="flex align-items-center flex-wrap">
        <div className="flex align-items-center" style={{ width: "40%" }}>
          <img alt={file.name} role="presentation" src={file.objectURL} width={100} />
          <span className="flex flex-column text-left ml-3">{file.name}</span>
        </div>
        <Button
          type="button"
          disabled={item ? item.main : false}
          icon="pi pi-bookmark-fill"
          className={
            "p-button-outlined p-button-rounded ml-auto" + (item ? (item.main ? " p-button-success" : "") : "")
          }
          onClick={() => SetMain(file.objectURL)}
        />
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

  const SetMain = (data) => {
    setUploadFiles((prev) => ({
      ...prev,
      [label]: prev[label]
        ? prev[label].map((item) => {
            if (item.file.objectURL === data) {
              item.main = true;
            } else {
              item.main = false;
            }
            return item;
          })
        : [],
    }));
    if (value) {
      setMainSave(true);
      value.map((item, i) => {
        if (i === data) {
          item.main = true;
        } else {
          item.main = false;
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
      tempFiles.push({ file: e.files[i], main: false, isImage: true });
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
        if (value.length === 0) {
          tempFiles[0].main = true;
        }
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

  const mainImageSave = async () => {
    const mainImageData = [];

    value?.map((item) => {
      mainImageData.push({
        id: item.id.toString(),
        main: item.main,
      });
    });
    await ComponentService.mainComponentImageUpdate(mainImageData)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Main Image Changed Successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error5"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  // {
  //   "imageGetArray": [
  //     {
  //       "data": {
  //         "id":"8612",
  //          "main": true
  //        }

  //     }
  //   ]
  // }

  return (
    <div className="p-5">
      {confirmDia && <ConfirmDialog />}
      <div className="card">
        <FileUpload
          name="demo[]"
          headerTemplate={headerTemplate}
          customUpload={true}
          multiple
          accept="image/*"
          itemTemplate={itemTemplate}
          maxFileSize={10000000}
          onRemove={onRemove}
          onClear={onClear}
          onSelect={onSelect}
          ref={uploadRef}
          emptyTemplate={<p className="m-0">{t("Drag and drop files here to upload")}</p>}
          chooseLabel={t("Choose")}
          cancelLabel={t("Cancel")}
          invalidFileSizeMessageSummary={""}
          invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
        />
      </div>
      <div className="card p-5">
        {value &&
          value.map((item, index) => (
            <ImageItem
              key={index}
              name={item.name}
              url={item.url}
              main={item.main}
              deleteFunc={() => Delete(index)}
              setMain={() => SetMain(index)}
            />
          ))}
        {mainSave && (
          <div className="text-right mt-6">
            <Button
              type="button"
              className="p-button-inlined p-button-rounded p-button-info ml-auto"
              icon="pi pi-save"
              autoFocus
              onClick={() => mainImageSave()}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploadComponent;
