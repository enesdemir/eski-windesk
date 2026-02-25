Here's a clean and developer-friendly `README.md` you can use for your `react-feature-flag-sdk` library:

---

```markdown
# 🚀 React Feature Flag SDK

A lightweight, pluggable **feature flag SDK** for React and React Native apps using a **GraphQL backend**.

Supports:
- 🔁 Auto-sync
- 🧠 In-memory & persistent caching (localStorage or AsyncStorage)
- 🌍 Multi-tenant or single-tenant
- ⚛️ React Context + Hooks

---

## 📦 Installation

```bash
npm install @signumtte/feature-flag-react-sdk
# or
yarn add @signumtte/feature-flag-react-sdk
```

> For **React Native**, also install AsyncStorage:
```bash
npm install @react-native-async-storage/async-storage
```

---

## ⚙️ Basic Setup

### 1. Wrap your App with the Provider

```tsx
// App.tsx
import React from "react";
import { FeatureFlagProvider } from "react-feature-flag-sdk";

const featureFlagOptions = {
  graphqlEndpoint: "https://your-api.com/graphql",
  applicationName: "MyApp",
  stageName: "PROD",
  defaultCustomerInstance: "customerA", // for single-tenant mode
  autoSyncInterval: 10000 // auto-sync every 10 seconds
};

function App() {
  return (
    <FeatureFlagProvider options={featureFlagOptions}>
      <YourApp />
    </FeatureFlagProvider>
  );
}

export default App;
```

---

### 2. Use the `useFeatureFlag` hook

```tsx
// Dashboard.tsx
import React from "react";
import { useFeatureFlag } from "react-feature-flag-sdk";

export function Dashboard() {
  const isNewDashboard = useFeatureFlag("new_dashboard");

  return (
    <div>
      {isNewDashboard ? <NewUI /> : <OldUI />}
    </div>
  );
}
```

---

## 🔄 Force Manual Sync

If you want to manually refresh feature flags:

```tsx
import { useFeatureFlagSDK } from "react-feature-flag-sdk";

const { sdk } = useFeatureFlagSDK();

await sdk.forceRefresh();
```

---

## 🧠 Caching & Persistence

- By default, uses **localStorage** on web.
- For React Native, you can pass `persistence: new AsyncStoragePersistence()`.

```ts
import { AsyncStoragePersistence } from "react-feature-flag-sdk";
import AsyncStorage from "@react-native-async-storage/async-storage";

const sdk = new FeatureFlagSDK({
  ...options,
  persistence: new AsyncStoragePersistence(AsyncStorage)
});
```

---

## 📄 API Summary

| Hook/Function               | Description                                 |
|----------------------------|---------------------------------------------|
| `useFeatureFlag(key)`      | Returns `true/false` for a flag             |
| `useFeatureFlagSDK()`      | Returns `{ sdk, isLoading, version }`       |
| `sdk.forceRefresh()`       | Manually re-sync flags                      |
| `autoSyncInterval`         | Automatically sync every X ms               |
| `persistence`              | Optional storage provider                   |

---

## 🧪 Testing Locally

```bash
npm run build
npm link
cd your-app
npm link react-feature-flag-sdk
```


## 🧑‍💻 Author

Made with ❤️ by Hadi


                     ___,                             ___                       
                    ,3B#Z@Kg_       _,___,_,     ,yg@BWBNj                      
                    {@&E#QBBZWKgWQBBZBKB9QE@ZBWgBKBWDE@ZBB                      
                    MMZMKB@QRBZMKBg&B@QRBZMKB@&B@QRBZMKB@&                      
                    ^W3BKBB6B@QBW3BKBB6BBQBW3BKBB6BBQBW3BK                      
                   _#$BMUBEWBB@M$BQUBEWBB@M$BEUBE@BB@M$BEUB_                    
                  ;B$KRMQWQZBKB$QRMQWQZBK@MQRMQMQZBK@MQRMQMQ1                   
                  ZMK@9QW9Z#BZQK@9QW9Z#K@MK@9QVBZ#K@MKB9QVBZ#y                  
                 {9@KMWQMWMPOO]VVXMPOTPMTBTB3TO6QUTMVKM@QBBDWj                  
                 MBQQBg9KU^^      /Y)]^^,     /YY'^^/^T9#BS#E&                  
                 3Q#BgBT;;,  __g,  ,,;\\\\^^`  _y,, \''TBjB@Kj                  
                  Q9WEB.\.   ip]]    `^^^,;;;  O_Bp  ,,,d3BSWF                  
       ,  .,. ,.  ]Q9WZp^,;  }}Bd ];;,   L ^^) KRZ#   ']jB@MBU ., .. ,,,_       
        _ ,  .     fBZVQ^,   ` " ;]]^  y,   L]]  `    L\M@QQ   ...  ,, _      
      `             ^OQ@$C''//,],,   L;;\;Y.,^,^  C''/jKB@T               `     
                      `MMBKgj; \\^`^^ ^d;,,L\'')^/_/g$MPO^                      
                ay-_      ^TMMQ#@WgQpjQPggggpMg#$KMPY``                         
                 M9KW;          _#BQRBBQBB@KB9g_                                
                    QQ\_       yMBKBBU9MZQ@BB&MB_                               
                     M@jDjjg g3DBWXQWQB^[K9W3K$BD                               
                      `TMfQPQQMQQBI BUB\[&QE N#B]                               
                               9QEk^#BgFgBD@ 9@9g                               
                               BD@^ @9QFXBB@ $W9D                               
                               ZBKj BQB [B3B KBBQ                               
                         `   ,,WBBF.BWBk3KW9 3BQW_` .                           
                            a@WPP' _QQB fBZQ Y^TfByy  ` ,   .                   
                    ,   `      , ._#9UT  V06Bj         `    ß                    
                              :`      `   ` `Y `      .                         
                           .       ,   .      ,    .                            
                                      `   `                                     
