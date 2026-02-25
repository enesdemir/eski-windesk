import "primeflex/primeflex.css";
import "primeicons/primeicons.css";
import { PickList } from "primereact/picklist";
import { ProgressSpinner } from "primereact/progressspinner";
// import 'primereact/resources/themes/lara-light-indigo/theme.css';
import "primereact/resources/primereact.css";
import React, { useEffect } from "react";

import "./style/PickList.css";

interface Params {
  source: any;
  setSource: React.Dispatch<React.SetStateAction<any[]>>;
  sourceTitle: any;
  target: any;
  setTarget: React.Dispatch<React.SetStateAction<any[]>>;
  targetTitle: any;
  customItemTemplate?: any;
  filter?: any;
  filterBy?: string;
  loading?: boolean;
}

export const SignumPickList = ({
  setSource,
  source,
  sourceTitle,
  target,
  setTarget,
  targetTitle,
  customItemTemplate,
  filter,
  filterBy,
  loading,
}: Params) => {
  useEffect(() => {}, []);

  const onChange = (event: any) => {
    setSource(event.source);
    setTarget(event.target);
  };

  const itemTemplate = (item: any) => {
    return (
      <div className="product-item">
        <div className="product-list-detail">
          <h5 className="mb-2">{item.name ? item.name : ""}</h5>
          <span className="product-category">{item.description ? item.description : null}</span>
        </div>
      </div>
    );
  };
  // console.log(target, source, "target source");
  //TARGET YENİ LİSTEMİ İÇİNDE TUTUYOR, SOURCE SOLDAKİ LİSTEMİ İÇİNDE TUTUYOR

  return (
    <div className="grid">
      <div className="col-12 pick-list">
        {loading ? (
          <ProgressSpinner />
        ) : (
          <PickList
            source={source}
            target={target}
            onChange={onChange}
            itemTemplate={customItemTemplate || itemTemplate}
            sourceHeader={sourceTitle}
            targetHeader={targetTitle}
            sourceStyle={{ height: "30rem" }}
            targetStyle={{ height: "30rem" }}
            showSourceControls={false}
            filter={filter ? filter : false}
            filterBy={filterBy || "name"}
            style={{ width: "100%", height: "100%" }}
          />
        )}
      </div>
    </div>
  );
};
