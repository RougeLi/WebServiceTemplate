# Fastify 升級與 Core 相容性規格

[實作工單 #43](https://github.com/RougeLi/WebServiceTemplate/issues/43) · [依賴升級總規格 #27](https://github.com/RougeLi/WebServiceTemplate/issues/27) · [基準 main `45255d1`](https://github.com/RougeLi/WebServiceTemplate/tree/45255d1210fa9cc893ba846ed36f4fb5fee4fbc3)

開發者應能用既有路由和型別 helper 撰寫服務，送出請求時得到相同的驗證與回應，停止服務時正確釋放資源。此規格承接 #27 的 HTTP 範圍。Node 24、pnpm 11.7.0 及目前 CI 以此基準為準。[manifest](../package.json) · [lockfile](../pnpm-lock.yaml) · [CI](../.github/workflows/ci.yaml)

## 版本範圍

2026-12-11（Asia/Taipei）已複核 npm 官方 registry 的 `latest` 穩定標籤。下表列出基準鎖檔的解析版本與實作目標。開始實作時重查標籤；如已移動，在實作 PR 說明更新後的目標表與相容性差異後再鎖版。候選版及 alpha 不列入。只針對表內直接依賴更新 manifest 和 lockfile，間接依賴由各套件的相容範圍解析。若有 peer、engine 或實際行為衝突，逐項記下最高可用版本、原因與解除條件；保留現有 pnpm 安裝政策及 Prisma 版本。[Fastify 5.12.8](https://github.com/fastify/fastify/releases/tag/v5.12.8) · [npm 版本標籤](https://registry.npmjs.org/-/package/fastify/dist-tags)

| 套件 | 目前鎖定 | 目標 |
| --- | --- | --- |
| `fastify` | 5.3.3 | 5.12.8 |
| `@fastify/awilix` | 8.0.0 | 8.3.2 |
| `@fastify/env` | 5.0.2 | 7.0.1 |
| `@fastify/helmet` | 13.0.1 | 13.2.1 |
| `@fastify/request-context` | 6.2.0 | 7.0.6 |
| `@fastify/swagger` | 9.5.1 | 9.10.0 |
| `@fastify/swagger-ui` | 5.2.2 | 6.1.5 |
| `@fastify/type-provider-typebox` | 5.1.0 | 6.3.1 |
| `awilix` | 12.0.5 | 14.0.2 |
| `pino` | 9.7.0 | 10.4.0 |
| `pino-pretty` | 13.0.0 | 13.2.0 |
| `close-with-grace` | 2.2.0 | 2.5.0 |
| `openapi-types` | 12.1.3 | 12.1.3 |
| `@sinclair/typebox` | 0.34.33 | 以新版 schema 套件取代；同名套件的 latest 為 0.34.52 |
| `typebox` | 未列為應用依賴 | 1.4.9 |
| `ajv-formats` | 3.0.1（間接） | 3.0.1（確認 provider peer 已滿足） |

`@fastify/type-provider-typebox@6.3.1` 要求 `typebox ^1.1.14` 及 `ajv-formats ^3.0.1`。應用直接 import 的套件要在 manifest 宣告，並以 `pnpm why` 及 lockfile 確認 peer 實際連到的版本。Fastify 5.12.8 支援 Pino 9.14 以上的 9.x 或 10.1 以上的 10.x。檢查完整依賴樹在 Node 24 能安裝與載入。`typebox` 1.4.9 的預設入口為 ESM。Node 能載入並不保證既有 Jest 能執行相同 runtime import；先用真實 DTO 重現，必要時只調整受影響的載入或測試轉譯，維持型別檢查。[Provider 6.3.1 metadata](https://registry.npmjs.org/@fastify/type-provider-typebox/6.3.1) · [Fastify metadata](https://registry.npmjs.org/fastify/5.12.8)

新發行版本可能受既有 pnpm `minimumReleaseAge`、engine 或 peer 條件影響。以實際設定與 registry 發行時間確認可安裝時點；cooldown 期間可先取得基準，條件滿足後重試。記錄實際解析到的版本，保留供應鏈保護。Swagger 9.10.0 新增 OpenAPI 3 path parameter 的 `style`、`explode` 描述；對實際文件差異逐項判讀。[Swagger 9.10.0](https://github.com/fastify/fastify-swagger/releases/tag/v9.10.0) · [pnpm 設定](https://pnpm.io/settings#minimumreleaseage)

## Core 可能需要怎麼改

| 接點 | 既有行為與實作邊界 |
| --- | --- |
| DTO 與公開型別 | Provider 5 → 6 改用 `typebox` 1.x。將共用 DTO、`Static`／`TSchema`、實際引用與 README 範例一起遷移，保留 `RouteRequest`、`TypedResponse` 等 helper 的名稱、參數與推導。用同一個消費端範例在基準與升級版各編譯一次，檢查既有呼叫方式與新 schema 的推導；如舊 schema 使用者需要改 import 或型別，列出必要遷移和前後範例，交由維護者確認公開型別影響。[共用型別](../src/core/server/types/request-context.types.ts) · [共用 DTO](../src/core/server/dto/common.dto.ts) |
| HTTP 啟動與外掛 | 核對 Fastify 初始化、request ID、Helmet、request context/Pino、Swagger 註冊順序。維持既有 Ajv 驗證行為。非 production 的 `/docs`、UI 靜態資源和 `/docs/json` 需可取用。清單中的 `@fastify/env` 未在 bootstrap 註冊，設定仍由 `loadEnvironment` 讀入。[HTTP bootstrap](../src/core/server/bootstrap/web-server.ts) · [設定入口](../src/core/config/load-environment.ts) |
| DI 與停止服務 | `disposeOnResponse: true` 清理 request scope，`disposeOnClose: true` 讓 Fastify 關閉時釋放 root 容器。Awilix 13 改變容器預設型別，14 改成反向呼叫 disposer，等待清理完成後彙整錯誤，並拒絕執行中的重複 dispose。先檢驗 CLASSIC 注入、生命週期與清理責任，再依失敗案例修正。[DI 容器](../src/core/di/di-container.ts) · [Awilix 變更紀錄](https://github.com/jeffijoe/awilix/blob/v14.0.2/CHANGELOG.md) |

## 實作驗收

### 如何取得可比較的結果

在兩個乾淨工作區分別使用開工時的未升級程式碼（記錄完整 base SHA）和實作 head。若 base 已超過本文記錄的盤點 SHA，先核對這段期間的相依或契約差異。固定同一個 Node 24 patch、pnpm 版本、合成資料、路由設定、請求次序與驗收程式，只替換必要的 schema import。記錄版本與啟動指令。預期值取自基準和既有契約，不以升級後的快照反推。逐案保留 status、約定的 headers、body、必要副作用與次數；OpenAPI 依 method/path 比對 schema、security 與參數。JSON 可排序鍵，動態 request ID 驗證唯一性及與 log／回應的對應，時間與臨時連接埠才依語意正規化。把差異分成既有行為、上游已說明的差異與新回歸，分別記錄 PASS、FAIL、BLOCKED、NOT RUN。保留可重跑的命令與 fixture 版本或內容，不把一次性輸出納入產品。

先讀 [工程與審查準則](../AGENTS.md)。可沿用[既有生命週期測試](../src/core/app/spec/application-lifecycle.spec.ts)中的測試資源與真實 HTTP 入口。

| 情境 | 通過條件 |
| --- | --- |
| 安裝與載入 | Node 24、pnpm 11.7.0 於乾淨 checkout 完成 `pnpm install --frozen-lockfile`。完成 `pnpm run prisma:generate`、`pnpm run lint`（含原始碼與測試型別檢查）、`pnpm run unittest`、`pnpm run build`。用既有 Jest 設定實際 import DTO，再從獨立 Node 程序載入 build 中同一個 DTO。TypeBox 1.x 的 ESM 載入須在兩個入口各自成功。 |
| 型別與 HTTP | 以測試用 BaseModule／BaseRoute 明確註冊一條具有 params、query、body 和 response 的路由。README 的 catalog 是範例；公開 `WebServer` 是 `FastifyInstance`，範例用明示 route generic。用 `type:check:spec` 納入的 fixture 驗 `RouteRequest`、`TypedResponse` 與 `@ts-expect-error` 負例，不要求裸 `server.get` 自動推導。正確欄位能推導、錯誤型別在編譯時被拒；真實 Fastify 對合法輸入成功與無效輸入 400 的結果符合基準。比對 response 欄位、必填／可選及實際序列化。用 `GET /` 驗證 HTML 與 content type，再比對 `WebError` 額外欄位與未知錯誤的 500 回應。 |
| 文件與 headers | 非 production 取回 UI 頁面、實際引用的靜態資源與 JSON，核對 route、schema 與選用的 ServiceAuth。以 production 設定在本機檢查文件未公開。比對 Helmet 與 UI 可載入所需的 CSP 行為；遇到新版安全標頭差異，說明實際影響。 |
| Request scope 與清理 | 送出兩個並行請求，核對 logger 綁定各自 request ID、request scope 個別清理、root singleton 可跨請求共用。正常停止後 root 只清理一次。分別模擬 required 初始化錯誤、listen 失敗、依序 stop 兩次、模組清理失敗。`Application.stop()` 會逆序停止模組，記錄個別 module.stop() 拋出的錯誤後繼續並 resolve。核對原始啟動錯誤及清理次數，另記錄 disposer 錯誤在哪一層可觀察；Awilix 的 AggregateError 不等於公開 stop 應 reject。 |

### 編譯後 HTTP 驗收入口

在乾淨工作區以 `NODE_PATH=./build node <驗收入口.cjs>` 載入編譯後的 `setupApp`、`WebServerModule` 與測試用路由，依生命週期測試注入可計數的假資源，保留正式 Fastify、Awilix 與 logger。在受控設定下 initialize → start → loopback HTTP → stop。Logger 測試用分別帶不同 marker 的兩個重疊請求，記錄各自的 request ID 與日誌，逐一配對。需要 `inject` 時以公開的 `createWebServer`、`registerRoutes` 建立 instance。正式 `build/index.js` 的 global initializer 需要連上 Prisma，此隔離驗收覆蓋 Core HTTP 組裝；另列完整程序與真實 DB 的驗證狀態。[應用程式](../src/core/app/application.ts) · [全域註冊](../src/core/di/global-di-configs.ts) · [公開型別](../src/core/types/di.types.ts)

實作 PR 附上解析版本、測試指令、base/head、HTTP／OpenAPI 差異與結果。對每個 Core 修改指出所處理的上游變更或基準失敗；若公開契約無法延續，說明受影響呼叫端、可選作法及遷移步驟，再決定契約變更。回退以同一個實作版本的程式、manifest 與 lockfile 為單位。
