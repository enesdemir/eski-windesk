import { TabPanel, TabView } from "primereact/tabview";
import { RefObject, useEffect } from "react";


const useComponentsTestId = (tabViewRef: RefObject<TabView>, tabPanelRef: RefObject<TabPanel>) => {
  useEffect(() => {
      if (tabViewRef.current) {
          tabViewRef.current.getElement().dataset.id = "demotest-tabview";
    }
  }, [tabViewRef]);
    
    useEffect(() => {
        if (tabPanelRef.current) {
            // tabViewRef.current.getElement().dataset.id = "demotest-tabview";
            console.log("tab panel current",tabPanelRef.current);
        }
    }, [tabPanelRef]);
    
};

export default useComponentsTestId;


// import React, {  useEffect } from 'react';

// const useComponentsTestId = (tabPanelRef: React.RefObject<HTMLDivElement>, dataSetId: string) => {
//     useEffect(() => {
//         if (tabPanelRef.current) {
//             tabPanelRef.current.dataset.id = dataSetId;
//         }
//     }, [tabPanelRef, dataSetId]);
// };

// export default useComponentsTestId;