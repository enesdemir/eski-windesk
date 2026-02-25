import { useTranslation } from "react-i18next";

import WorkSpaceService from "../services/workspace";
import useToast from "./useToast";
import { setWorkSpaceTree } from "../features/workSpaceTreeData/workSpaceTreeDataSlice";
import { useAppDispatch } from "../app/hook";


interface Node {
  id: string;
  category: string;
  categoryInfo: {
    identifier: string;
    label: [];
  };
  name: string;
  nodeType: string;
  nodeTypeInfo: {
    identifier: string;
    label: [];
  };
  owner: string;
  tag: string[];

  className?: string,
  canDelete: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm?: string;
  children: Node[];
  icon: string;
  _type: string;
  // updatedAt: string,
  // createdAt:string
}

function useSelectWorkSpace() {

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  
  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      if (i._type === 'Folder') {
        i.icon = "pi pi-fw pi-folder";
      }
      if (i._type === 'Project') {
        i.icon = "pi pi-fw pi-file";
      }
    }
  };

  const selectWorkSpace = (workSpaceId: string) => {
    WorkSpaceService.getWorkSpaceWithChildren(workSpaceId)
      .then((response) => {
        console.log("response", response.data);

        let data = response.data.root;
        fixNodes([data]);
        dispatch(
          setWorkSpaceTree(data)
        );
        localStorage.setItem('selectedWorkSpaceId', JSON.stringify(workSpaceId));
        //callback()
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

  return { selectWorkSpace };
}

export default useSelectWorkSpace;