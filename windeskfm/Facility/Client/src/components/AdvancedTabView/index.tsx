import React, { useEffect } from "react";
import { TabView, TabPanel } from "primereact/tabview";

interface ITabPanel {
  header: string;
  content: any;
  props?: any;
}

interface IProps {
  panels: ITabPanel[];
}

const PanelMemo = ({ setRefreshTable, refresh, setRefresh, setMark, index, Panel, props }: any) => {
  React.useEffect(() => {
    if (refresh) {
      setRefreshTable((prev: any) =>
        prev.map((item: any, i: any) => (i === index ? { ...item, mark: false, refresh: false } : item)),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);
  return (
    <Panel
      {...props}
      refresh={refresh}
      setRefresh={setMark}
      setRefreshImmediately={setRefresh}
      setRefreshThisPage={() => setMark(index)}
    />
  );
};

const AdvancedTabView = React.forwardRef(({ panels = [] }: IProps) => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [refreshTable, setRefreshTable] = React.useState(
    panels.map(() => ({ mark: false, refresh: false, active: false })),
  );
  // console.log(refreshTable);

  useEffect(() => {
    const panelRefresh = refreshTable[activeIndex].mark;
    if (panelRefresh) {
      setRefreshTable((prev) => prev.map((item, index) => (index === activeIndex ? { ...item, refresh: true } : item)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, refreshTable]);

  useEffect(() => {
    const panelRefresh = refreshTable[activeIndex].active;
    if (!panelRefresh) {
      setRefreshTable((prev) =>
        prev.map((item, index) => (index === activeIndex ? { ...item, active: true, refresh: true } : item)),
      );
    }
  }, [activeIndex, refreshTable]);

  const renderPanels = panels.map((panel: ITabPanel, index) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const PanelUseMemo = React.useMemo(() => {
      const Panel = panel.content;
      const refresh = refreshTable[index].refresh;
      const setRefresh = (indexRefresh: number) => {
        setRefreshTable((prev) => prev.map((item, i) => (i === indexRefresh ? { ...item, refresh: true } : item)));
      };
      const setMark = (indexRefresh: number) => {
        if (activeIndex === indexRefresh) {
          setRefresh(indexRefresh);
          return;
        }
        setRefreshTable((prev) => prev.map((item, i) => (i === indexRefresh ? { ...item, mark: true } : item)));
      };

      return (
        <PanelMemo
          setRefreshTable={setRefreshTable}
          refresh={refresh}
          setRefresh={setRefresh}
          setMark={setMark}
          index={index}
          Panel={Panel}
          props={panel.props}
        />
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshTable[index].refresh, panel.props]);

    return (
      <TabPanel header={panel.header} key={index}>
        {PanelUseMemo}
      </TabPanel>
    );
  });

  return (
    <div>
      <TabView
        renderActiveOnly={true}
        activeIndex={activeIndex}
        onTabChange={(e: any) => {
          setActiveIndex(e.index);
        }}
      >
        {renderPanels}
      </TabView>
    </div>
  );
});

export default React.memo(AdvancedTabView);
