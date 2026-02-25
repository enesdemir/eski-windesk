import { Menu } from "primereact/menu";
import { MenuItem } from "primereact/menuitem";
import React, { useRef } from "react";

import "./style/SignumTableOverlayPanel.scss";

interface Params {
  op: React.MutableRefObject<any>;
  rowData: Object;
  children?: React.ReactNode;
  onClick: (rowData: any) => void;
  menuItems?: MenuItem[];
  disabled?: boolean;
}
export const SignumTableOverlayPanel = ({ rowData, onClick, menuItems, disabled }: Params) => {
  const menuRight = useRef<Menu>(null);

  if (!menuItems || menuItems?.length === 0) {
    return null;
  }
  return (
    <>
      <Menu model={menuItems} popup ref={menuRight} id="popup_menu_right" popupAlignment="right" />
      <span
        className={`cursor-pointer three-dots text-0 ${disabled ? "opacity-50 pointer-events-none" : ""}`}
        onClick={(event: any) => {
          if (!disabled) {
            menuRight?.current?.toggle(event);
            onClick(rowData);
          }
        }}
      >
        <i className="pi pi-ellipsis-h" />
      </span>
    </>
  );
};

interface ListItemParams {
  rowData?: Object;
  onClick: (e?: any) => void;
  title: string;
  disabled?: boolean;
}
const ListItem = ({ rowData, onClick, title, disabled }: ListItemParams) => {
  return (
    <li className={disabled ? "p-2 text-400" : "p-2 cursor-pointer"} onClick={onClick}>
      {title}
    </li>
  );
};

SignumTableOverlayPanel.ListItem = ListItem;
