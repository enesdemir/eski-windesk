import React, { useEffect } from "react";
import AdvancedTabView from "./index";

const Tab1 = ({ refresh, setRefresh }: any) => {
  console.log("Tab1");
  

  const [count, setCount] = React.useState(0);
  useEffect(() => {
    if (refresh) {
      console.log("Tab1 useEffect");
      setCount((prev) => prev + 100);
    }
  }, [refresh]);
  return (
    <div>
      <h1>Tab 1</h1>
      <button onClick={() => setRefresh(1)}>Refresh</button>
      <div>Count: {count}</div>
      <button onClick={() => setCount(count + 1)}>Count</button>
    </div>
  );
};

const Tab2 = ({ refresh,setRefreshImmediately }: any) => {
  console.log("Tab2");
  const [count, setCount] = React.useState(0);

  useEffect(() => {
    if (refresh) {
      console.log("Tab2 useEffect");
      setCount((prev) => prev + 100);
    }
  }, [refresh]);
  return (
    <div>
      <h1>Tab 2</h1>
      <button onClick={() => setRefreshImmediately(0)}>Refresh Im</button>
      <div>Count: {count}</div>
      <button onClick={() => setCount(count + 1)}>Count</button>
    </div>
  );
};

export default function Test() {
  return (
    <div>
      <AdvancedTabView
        panels={[
          {
            header: "Tab 1",
            content: Tab1,
            props:{
              prop1:1
            }
          },
          {
            header: "Tab 2",
            content: Tab2,
          },
        ]}
      />
    </div>
  );
}
