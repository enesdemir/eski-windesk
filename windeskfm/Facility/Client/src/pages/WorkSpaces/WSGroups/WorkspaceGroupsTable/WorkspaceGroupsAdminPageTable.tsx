import React, {  useState } from "react";
import { useTranslation } from "react-i18next";


import useToast from "@/hooks/useToast";

import { useAppSelector } from "@/app/hook";
import CustomWorkSpaces from "@/components/CustomWorkSpaces/CustomWorkSpaces";
import { WorkspaceGroupsTable } from "./WorkspaceGroupsTable";


export const WorkspaceGroupsAdminPageTable = React.forwardRef(() => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  
  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const language = useAppSelector((state) => state.language.language);




  
  return (
    <>
     
      <div className="grid crud-demo">
        <div className="col-12">
          
          <div className="formgrid grid">
                  <div className="field col-12 md:col-4" id="denemeID">
          <CustomWorkSpaces
          selectedWorkspace={selectedWorkspace}
           setSelectedWorkspace={setSelectedWorkspace}
            fieldLabel="Workspace"
            placeholder="Select Workspace"

          />
          </div>
          </div>
        
          <WorkspaceGroupsTable
            selectedWorkspaceId = {selectedWorkspace}
          
          /> 
        </div>

       
      </div>
    </>
  );
});
