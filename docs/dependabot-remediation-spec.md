# Dependabot 相依套件修復與相容性驗收

[實作工單 #46](https://github.com/RougeLi/WebServiceTemplate/issues/46) · [前次升級 #45](https://github.com/RougeLi/WebServiceTemplate/pull/45) · [基準 main `3192412`](https://github.com/RougeLi/WebServiceTemplate/tree/319241292fa32307bd343ff7a6cbe9375aed9c7f) · [開啟中的警告](https://github.com/RougeLi/WebServiceTemplate/security/dependabot?q=is%3Aopen)

模板使用者應能用既有設定安裝、啟動及測試服務。這次修復涵蓋直接與間接相依，保留環境設定、HTTP 驗證、回應、開發命令及既有品質檢查。實作與審查前請先讀 [工程準則](../AGENTS.md) 和工單。以下為待驗收的規格。

## 盤點基準

2026-12-13（Asia/Taipei）在 Fastify 5.12.8 已合併的 `main` 上，共有 **51 筆 Open、17 個套件**。49 筆屬間接相依。直接相依的兩筆來自同一則 [Zod 公告](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)，分別指向 [pnpm-lock.yaml](../pnpm-lock.yaml) 與 [package.json](../package.json)。計數單位是 GitHub 警告，可能重複涵蓋同一公告或不同版本。

| GitHub 標記 | Critical | High | Moderate | Low | 合計 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Development | 1 | 14 | 11 | 1 | 27 |
| 其餘 | 1 | 15 | 6 | 2 | 24 |
| 合計 | 2 | 29 | 17 | 3 | 51 |

標記只能用於初步分類。正式安裝是否包含某個版本，要以實際相依路徑判斷。程式是否會走到公告描述的行為，還要核對平台、設定及呼叫端。

## 修復清單

版本欄列出鎖檔中該名稱的**所有版本**，其中可能已有安全版本。編號連到需有權限才能讀取的 Dependabot 詳情。表中四個明列的版本下限採當日 Dependabot 提供的套件升級建議。實作時逐筆比對公告的受影響範圍與修補分支，採用能涵蓋該路徑全部警告的相容穩定版。若當時已有新公告，另列差異。

| 套件 | 鎖定版本 | 筆數 | 警告編號 | 目標與查核入口 |
| --- | --- | ---: | --- | --- |
| `cross-spawn` | 7.0.6 | 3 | [115](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/115)、[113](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/113)、[116](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/116) | 7.x 至少 7.1.1。檢查 `cross-env`、`execa`、ESLint 與 `foreground-child`。 |
| `shell-quote` | 1.8.2 | 2 | [53](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/53)、[61](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/61) | 至少 1.9.0。由 `concurrently` 引入，驗證開發啟動指令。 |
| `fast-uri` | 3.0.6、4.2.4 | 12 | [77](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/77)、[76](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/76)、[58](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/58)、[88](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/88)、[83](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/83)、[72](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/72)、[60](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/60)、[82](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/82)、[101](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/101)、[89](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/89)、[102](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/102)、[103](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/103) | 3.x 至少 3.1.9。保留相容的 4.x 路徑，分開驗證兩支。 |
| `ajv` | 6.12.6、8.17.1 | 1 | [23](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/23) | 分開核對 ESLint 的 6.x 與 Fastify／Prisma 的 8.x。 |
| `effect` | 3.20.0 | 1 | [111](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/111) | 由 `@prisma/config` 引入，先確認上游版本限制。 |
| `lodash` | 4.17.21 | 2 | [47](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/47)、[17](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/17) | 核對 `concurrently` 與 `@visx/*` 各自的路徑。 |
| `picomatch` | 2.3.1、4.0.2 | 3 | [44](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/44)、[45](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/45)、[41](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/41) | 分別查核 `micromatch`／Jest 與 `tinyglobby` 使用的版本。 |
| `yaml` | 2.8.0 | 1 | [42](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/42) | 核對 `@fastify/swagger` 和 `@fastify/swagger-ui`。 |
| `zod` | 3.25.20 | 2 | [104](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/104)、[105](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/105) | 至少 4.6.6。同步更新直接宣告與鎖檔，見下方設定驗收。 |
| `js-yaml` | 3.14.1、4.1.0 | 10 | [87](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/87)、[86](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/86)、[62](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/62)、[59](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/59)、[75](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/75)、[74](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/74)、[12](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/12)、[11](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/11)、[57](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/57)、[56](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/56) | 核對 `@istanbuljs/load-nyc-config` 的 3.x 與 `@eslint/eslintrc` 的 4.x。 |
| `minimatch` | 3.1.2、5.1.6、9.0.5、11.0.12 | 5 | [35](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/35)、[33](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/33)、[31](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/31)、[110](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/110)、[112](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/112) | 依 ESLint、`filelist`、TypeScript ESLint、`glob` 拆開查核。 |
| `brace-expansion` | 1.1.11、2.0.1、5.1.4 | 4 | [67](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/67)、[66](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/66)、[108](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/108)、[97](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/97) | 逐支追溯 `minimatch`，確認舊版沒有經另一條路徑留下。 |
| `flatted` | 3.3.3 | 1 | [38](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/38) | 核對 `flat-cache` 的解析結果。 |
| `browserslist` | 4.24.5 | 1 | [84](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/84) | 核對 Babel、`core-js-compat` 的解析結果。 |
| `glob` | 7.2.3、14.0.9 | 1 | [114](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/114) | 分開查核 Jest 與 `@fastify/static`。 |
| `@humanfs/node` | 0.16.6 | 1 | [80](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/80) | 由 ESLint 引入，驗證 lint。 |
| `@babel/core` | 7.27.1 | 1 | [55](https://github.com/RougeLi/WebServiceTemplate/security/dependabot/55) | 核對 Jest 與 `ts-jest`，驗證測試轉譯。 |

## 實作順序與限制

1. **先處理兩筆 Critical。** [cross-spawn 115](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) 涉及 Windows 批次檔，[shell-quote 53](https://github.com/advisories/GHSA-w7jw-789q-3m8p) 經開發工具引入。連同同套件其餘三筆一起處理。列出各使用情境與實測平台。只有 Linux CI 時，明列 Windows 未驗。
2. **追完間接相依的每條路徑。** 先查 `fast-uri`、`ajv`，再核對其餘正式或共用路徑。在基準鎖檔，`@fastify/ajv-compiler@4.0.9` 直接使用 `fast-uri@4.2.4`，但它使用的 `ajv@8.17.1` 又解析到 `fast-uri@3.0.6`。`fast-json-stringify@6.0.1` 和 `json-schema-resolver@3.0.0` 也引用 3.0.6。只有新版出現在鎖檔仍不足以通過驗收。
3. **單獨驗證 Zod 3 → 4。** 更新 manifest 宣告與解析版本，讓設定相容性差異能獨立審閱與回退。只修改必要的 schema、型別及測試，保留目前的設定入口。
4. **清理剩餘開發相依。** 依上游套件分組處理 ESLint、Jest、Babel 與檔案匹配工具，確認原本會被檢查的程式和測試仍在範圍內。相同路徑已由前一批修復時只需補上證據。

優先在既有相容範圍內更新鎖檔，其次更新必要的直接上游。不得將間接套件加入根依賴來掩蓋舊路徑，也不整批執行 `update:dependencies`、手改 lockfile 或跨 major 強制統一解析。確需暫時 override 時，在工單列出父套件、受限版本範圍、相容性證據、風險與移除條件，供維護者審查。

保留 [pnpm 工作區設定](../pnpm-workspace.yaml) 的 `allowBuilds` 與 Prisma 排除清單，維持既有發行緩衝期。`prisma`、`@prisma/client`、`@prisma/adapter-pg` 維持 7.10.1 同版。若上游鎖死版本而必須調整 Prisma、公開 API 或安全行為，在工單提出 **Decision Required**，說明證據、影響、最小可行選項及建議。其餘批次可繼續。範圍不含資料庫遷移、部署或同步下游專案。

## 相容性驗收

在未修改的 base 與實作 head 使用相同的 Node 24 patch、pnpm 11.7.0、合成資料與檢查程式。先記錄基準預期，再對照變更結果。若開工時 `main` 已前進，先記錄完整 SHA 與盤點差異。

| 驗收入口 | 通過條件 |
| --- | --- |
| [EnvironmentSchema](../src/core/config/environment.schema.ts) 與 [EnvironmentService](../src/core/services/environment.service.ts) | 在隔離環境測試空設定、合法及錯誤的 `APP_ENV`、`PORT`。預設環境為 production，預設 port 轉成數字 3000。分別測 `FORCE_PRISMA_QUERY_LOG`、`PRISMA_QUERY_ENABLE_JSON_PARSE` 缺值、`"true"`、`"false"` 和其他字串。缺值時核對解析物件是否含該欄及輸出是否為 `undefined`，避免 [Zod 4 的 optional 預設值差異](https://zod.dev/v4/changelog) 讓未提供的值變成 `false`。 |
| [設定邊界測試](../src/core/config/spec/environment.schema.spec.ts) 與 [服務測試](../src/core/services/spec/environment.service.spec.ts) | 連線池與查詢截斷長度須為正整數，拒絕零、前導零、小數及超出安全整數的值。逾時值接受 2147483647、拒絕 2147483648。非法值在建立服務時失敗並可辨識欄名。未提供 `DATABASE_URL` 仍可解析設定，`EnvironmentService` 只透過 `getDatabaseUrl()` 提供合成連線字串，不進入 `getConfig()` 或驗收日誌。 |
| [HTTP 組裝](../src/core/server/bootstrap/web-server.ts) 與 [既有 HTTP 規格](fastify-upgrade-spec.md) | 以相同測試路由對照成功回應、非法請求 400、回應序列化與 OpenAPI schema。非正式設定可取回 `/docs/json` 和 UI，production 設定不公開文件。驗證啟動及停止並交代外部資源替身範圍。 |
| 開發工具 | 用合成設定及可拋棄的本機測試環境驗證 `pnpm start` 先完成建置、啟動 watcher、變更後可重啟及停止時清理子程序。若因本機資料庫等條件無法完成，明列未驗步驟。比對 ESLint 與 Jest 掃描範圍及測試數量，維持既有規則與 TypeBox 轉譯。 |

## 驗證與結案

在乾淨 checkout 按 [CI](../.github/workflows/ci.yaml) 與正式 scripts 驗證，記錄每項命令的結果與退出碼。稽核分開執行，基準有告警時仍要收集兩份結果。

```bash
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm run prisma:generate
pnpm run lint
pnpm run unittest
pnpm run build
git diff --check
```

```bash
pnpm why fast-uri
pnpm audit --prod --json
pnpm audit --json
```

`pnpm run lint` 包含原始碼及測試型別檢查、Prettier、ESLint。`pnpm why` 以 `fast-uri` 示範，對表中其餘套件依樣核對。依公告 ID、套件、版本與路徑比對兩份 [pnpm audit](https://pnpm.io/cli/audit) 和 Dependabot。兩者的資料來源與計數可能不同。查詢失敗、權限不足或尚未重掃均記為待確認。

**實作 PR** 應附 base／head、實際解析版本與引入路徑、測試結果、CI 連結、差異及尚未驗證項目。若需回退，將該批次的 manifest、鎖檔、相容性修改與測試一起回退，再重做稽核並重開受影響的追蹤項目。

**合併後** 等預設分支的相依圖更新，在 #46 逐筆回填「警告編號／公告、原路徑與版本、修補後版本或移除證據、GitHub 狀態、後續工單」。以本表 51 個編號為分母，新警告另列。確認下列條件後再結案。

- 基準的 Critical、High 全數修復，變更未引入新的已知警告。這兩級的受影響版本都已移除或落在修補範圍，並核對 GitHub 的處置結果。
- Moderate、Low 也以清除為目標。確實無相容修補時，列出受阻上游、實際影響、替代措施、負責人、複查日期與追蹤工單，經維護者明確接受後才可列為例外。
- 分別統計 Fixed、Auto-dismissed、Dismissed 和 Open。只有修補或移除的證據才計入已修復。不得以關閉警告、忽略公告或放寬檢查取代修復。

**後續 CI 建議（另行決定）**　清理完成後再評估把 `pnpm audit --audit-level high` 納入完整依賴檢查，並定義 registry 無法使用時的處置。本次保留現有 CI 門檻，與 [CI 工單 #31](https://github.com/RougeLi/WebServiceTemplate/issues/31) 分開追蹤。
