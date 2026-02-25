import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import FormTreeService from "../../../../../services/formTree";
import TaskService from "../../../../../services/tasks";
import FormGenerate from "../../../../FormGenerate/FormGenerate";

interface Params {
  selectedNodeId: string;
  showOpenForm: boolean;
  setShowOpenForm: React.Dispatch<React.SetStateAction<boolean>>;
  selectedFormData: any;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  realm: string;
  tag: string[];
  formTypeId?: string;
  hasPlan?: boolean;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  parentId?: string;
  className?: string;
  code?: string;
  nodeType?: string;
  _type?: string;
  selectable?: boolean;
}

const OpenForm = ({ selectedNodeId, showOpenForm, setShowOpenForm, selectedFormData }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  return (
    <div className="container">
      <Dialog
        header={t("Form")}
        visible={showOpenForm}
        position="top"
        modal={false}
        style={{ width: "40vw", minWidth: "300px" }}
        onHide={() => {
          setShowOpenForm(false);
        }}
        resizable
        blockScroll={true}
      >
        <FormGenerate
          setShowOpenForm={setShowOpenForm}
          taskId={selectedNodeId}
          selectedNodeParentLabel={["Task"]} // Şu anda sadece Task'a form bağlandığı için static olarak Task yazıldı.
          selectedFormData={selectedFormData}
        />
      </Dialog>
    </div>
  );
};

export default OpenForm;
