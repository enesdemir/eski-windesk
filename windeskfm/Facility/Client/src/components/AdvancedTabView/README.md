# AdvancedTabView
- AdvancedTabView Componenti tarafından Tab componentlerine aktarılan proplar refresh , setRefresh , setRefreshImmediately,setRefreshThisPage
- refresh prop'u sayfa yenilenip yenilenmediğini gösterir.
- refresh true olup olmadığı kontrol edilip bu kontrole göre useEffect fonksiyonunda gerekli endpointler çağrılmalı (refresh true kontrol edilmeli bunun nedeni refresh değişimi useMemo tarafından kontrol edilir ve bu duruma göre component render edilir)
- setRefresh ve setRefreshImmediately props hangi tabın yenilenmesi gerektiğini söyler.
- iki fonksiyon da parametre olarak tab indexi alır.
- setRefresh fonksiyonu taba geçiş yapıldığı zaman tabın yenilenmesini sağlar.
- setRefreshImmediately fonksiyonu taba geçiş yapılmadan yenilenmesini sağlayacaktır.
- setRefreshThisPage fonksiyonu çağrıldığı componenting yenilenmesini sağlar.
- Component'e prop verebilmek için props keyine proplar yazılabilir.

``` es6
<AdvancedTabView
        panels={[
          {
            header: "Tab 1",
            content: Tab1,
          },
          {
            header: "Tab 2",
            content: Tab2,
            props:{
              prop1:1
            }
          },
        ]}
      />
```

# Örnek Kullanım

``` es6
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
      <button onClick={() => setRefresh(1)}>Refresh immediately</button>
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
      <button onClick={() => setRefreshImmediately(0)}>Refresh</button>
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

```