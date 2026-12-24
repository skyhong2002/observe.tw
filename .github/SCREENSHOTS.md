# 專案截圖來源

21 個專案各三張，共 63 張。輪播預設手動，支援箭頭、圓點、左右鍵與手機滑動；每張附雙語功能名稱並連回對應頁面。保留原本左右交錯、圖片向外延伸的版型。

全部以 **1600 × 1000 的瀏覽器畫面**實際取景，輸出同尺寸 AVIF，比例 16:10，未放大或裁切成另一比例。63 張於 2026-12-04 全部重拍，取景與前一版（2026-11-17／18／28）相同；必要時捲到功能內容，避免只拍到頁首；關係圖與非同步資料確認載入後才收錄。開票畫面觀測站為開票結束後的封存結果。輪播會預載附近圖片並等待解碼，切換時保留舊圖作底，再淡入新圖；快速連點以最後一次選擇為準，載入失敗保留舊圖並可重試。

MyZilla：在暫存 checkout `12a0aaa5dfc730d049aaeea8fe791586a63d0978`（仍是預設分支最新版）執行原有前端與 `docs/design-review/tools/seed.mjs`，使用獨立 SQLite 與合成資料。PocketLog：從 checkout `f28746bd344fbaebcf475f560f1430405ee1d3e3` 建置原有 server 與 web UI，在獨立 SQLite 日誌加入合成活動後重拍時間表、清單與所選活動詳情。兩者均未讀取正式私人資料。localplaud：官方唯讀 demo，合成資料。Weave In 補圖為公開產品頁的代理分工與白板示意，未模擬實際會議。urtube 與 infovore 為公開頁面。新文易數的公開網址對自動化瀏覽器回應 Cloudflare 驗證頁，改從同一份正式服務的主機本機埠取景。有影儀表板、部落格觀察為未登入狀態；Sky Status 以英文介面、UniCourse 與 PocketLog 以淺色主題取景，其餘為深色。

urtube 與 infovore 有五張含個人統計或所在地，首頁使用遮蔽後的副本（`*-masked.avif`），未遮蔽的原圖保留供比對。

資料與功能名稱維護在 `demo/screenshots.js`。

| 專案 | 功能畫面 | 來源 | 瀏覽器尺寸 | 日期／來源備註 |
| --- | --- | --- | --- | --- |
| tag | 新聞焦點與熱門關鍵字 | https://tag.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| tag | 同題不同標與事件脈絡 | https://tag.observe.tw/eve/914/ | 1600 × 1000 | 2026-12-04 |
| tag | 媒體報導關係 | https://tag.observe.tw/similarity/ | 1600 × 1000 | 2026-12-04 |
| youtube | 熱門關鍵字與頻道動態 | https://youtube.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| youtube | 直播熱度排行 | https://youtube.observe.tw/live/current?or=1,2,12,13,14,81 | 1600 × 1000 | 2026-12-04 |
| youtube | 每日議題與各台觀點 | https://youtube.observe.tw/ai/days | 1600 × 1000 | 2026-12-04 |
| blogs | 共同話題與部落格引用 | https://weblog.tw/ | 1600 × 1000 | 2026-12-04 |
| blogs | 文章中的引用段落 | https://weblog.tw/mentions/ | 1600 × 1000 | 2026-12-04 |
| blogs | 部落格引用關係圖 | https://weblog.tw/relations/ | 1600 × 1000 | 2026-12-04 |
| rep0rter | 多語社群報導 | https://rep0rter.observe.tw/index.html?lang=ZH | 1600 × 1000 | 2026-12-04 |
| rep0rter | 報導與原始來源 | https://rep0rter.observe.tw/posts/337/index.html?lang=EN | 1600 × 1000 | 2026-12-04 |
| rep0rter | 英文社群報導 | https://rep0rter.observe.tw/index.html?lang=EN | 1600 × 1000 | 2026-12-04 |
| site | 網站流量排行與月份比較 | https://site.observe.tw/#to=202610&from=202609 | 1600 × 1000 | 2026-12-04 |
| site | 標籤流量概況 | https://site.observe.tw/tag/ | 1600 × 1000 | 2026-12-04 |
| site | 網站技術分布 | https://site.observe.tw/tech/ | 1600 × 1000 | 2026-12-04 |
| urtube | 公開成員的觀看回顧 | https://urtube.observe.tw/skyhong.tw?lang=zh | 1600 × 1000 | 2026-12-04 |
| urtube | 觀看節奏與注意力趨勢 | https://urtube.observe.tw/skyhong.tw/insights?range=365d&sort=duration | 1600 × 1000 | 2026-12-04 |
| urtube | 私人觀看回顧介紹 | https://urtube.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| myzilla | 收藏、網摘與個人入口 | https://myzilla.observe.tw/ | 1600 × 1000 | 2026-12-04 MyZilla 12a0aaa5 · isolated synthetic fixture · home |
| myzilla | 瀏覽回顧與停留時間 | https://myzilla.observe.tw/ | 1600 × 1000 | 2026-12-04 MyZilla 12a0aaa5 · isolated synthetic fixture · overview |
| myzilla | 主題選集與推薦理由 | https://myzilla.observe.tw/ | 1600 × 1000 | 2026-12-04 MyZilla 12a0aaa5 · isolated synthetic fixture · collections |
| harmonica | 口琴圈動態與活動 | https://harmonica.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| harmonica | 全球口琴活動 | https://harmonica.observe.tw/events/?lang=zh-Hant | 1600 × 1000 | 2026-12-04 |
| harmonica | 比賽曲目與樂譜索引 | https://harmonica.observe.tw/scores/?lang=zh-Hant | 1600 × 1000 | 2026-12-04 |
| chumei | 校園公開貼文河道 | https://chumei.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| chumei | 兩校活動日曆 | https://chumei.observe.tw/calendar/ | 1600 × 1000 | 2026-12-04 |
| chumei | 活動時間與地點 | https://chumei.observe.tw/events/ | 1600 × 1000 | 2026-12-04 |
| mayor2026 | 候選人官方發文時間軸 | https://mayor2026.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| mayor2026 | 候選人議題光譜 | https://mayor2026.observe.tw/spectrum/ | 1600 × 1000 | 2026-12-04 |
| mayor2026 | 同縣市候選人政見比較 | https://mayor2026.observe.tw/compare/taipei/ | 1600 × 1000 | 2026-12-04 |
| plaud | 錄音檔案庫 | https://skyhong2002.github.io/localplaud/demo/ | 1600 × 1000 | 2026-12-04 |
| plaud | 錄音摘要與行動項目 | https://skyhong2002.github.io/localplaud/demo/file/904813b8118c1515cb314263?return_to=%2F | 1600 × 1000 | 2026-12-04 |
| plaud | 講者分離與逐字稿 | https://skyhong2002.github.io/localplaud/demo/file/904813b8118c1515cb314263?view=corrected&revision=2&tab=transcript&return_to=%2F | 1600 × 1000 | 2026-12-04 |
| pocketlog | 每日活動卡片 | https://github.com/skyhong2002/PocketLog | 1600 × 1000 | 2026-12-04 PocketLog f28746bd · isolated synthetic journal · timeline |
| pocketlog | 活動來源與脈絡 | https://github.com/skyhong2002/PocketLog | 1600 × 1000 | 2026-12-04 PocketLog f28746bd · isolated synthetic journal · sources |
| pocketlog | 活動細節與分類 | https://github.com/skyhong2002/PocketLog | 1600 × 1000 | 2026-12-04 PocketLog f28746bd · isolated synthetic journal · inspector |
| afterimage | 桌布視覺畫廊 | https://afterimage.skyhong.tw/ | 1600 × 1000 | 2026-12-04 |
| afterimage | 依作品瀏覽視覺收藏 | https://afterimage.skyhong.tw/ | 1600 × 1000 | 2026-12-04 |
| afterimage | 畫面細節與延伸聯想 | https://afterimage.skyhong.tw/#99f52f81bb15 | 1600 × 1000 | 2026-12-04 |
| blog | 個人部落格首頁 | https://skyhong.tw/ | 1600 × 1000 | 2026-12-04 |
| blog | 長文與專案紀錄 | https://skyhong.tw/tag/articles/ | 1600 × 1000 | 2026-12-04 |
| blog | 現在正在做的事 | https://skyhong.tw/now | 1600 × 1000 | 2026-12-04 |
| weave | 會議入口與產品介紹 | https://weave.nycu.ai/ | 1600 × 1000 | 2026-12-04 |
| weave | Omni、Muse 與 Codex 分工介紹 | https://weave.nycu.ai/#agents | 1600 × 1000 | 2026-12-04 |
| weave | 共享白板操作示意 | https://weave.nycu.ai/#whiteboard | 1600 × 1000 | 2026-12-04 |
| infovore | 跨平台生活概覽 | https://infovore.skyhong.tw/ | 1600 × 1000 | 2026-12-04 |
| infovore | 時間分布與年度回顧 | https://infovore.skyhong.tw/stats | 1600 × 1000 | 2026-12-04 |
| infovore | 正在進行的作品 | https://infovore.skyhong.tw/now | 1600 × 1000 | 2026-12-04 |
| status | 自架服務即時狀態 | https://status.skyhong.tw/ | 1600 × 1000 | 2026-12-04 |
| status | 各服務可用性歷史 | https://status.skyhong.tw/#products | 1600 × 1000 | 2026-12-04 |
| status | 憑證與網域到期監看 | https://status.skyhong.tw/#certificates | 1600 × 1000 | 2026-12-04 |

| harpscore | MuseScore 外掛與實際譜面 | https://skyhong2002.github.io/harpscore/ | 1600 × 1000 | 2026-12-04 |
| harpscore | 曲目版本與可編輯樂譜 | https://skyhong2002.github.io/harpscore/pieces/ | 1600 × 1000 | 2026-12-04 |
| harpscore | 編制與交付需求產生器 | https://skyhong2002.github.io/harpscore/brief/ | 1600 × 1000 | 2026-12-04 |
| tally | 六都市長開票結果對照 | https://tally.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| tally | 臺灣選舉地圖 | https://tally.observe.tw/?map=mayor#election-map | 1600 × 1000 | 2026-12-04 |
| tally | 2022 各頻道開票走勢 | https://tally.observe.tw/status.html?year=2022 | 1600 × 1000 | 2026-12-04 |
| puma-academic | 署名分布地圖 | https://puma-academic.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| puma-academic | 校區署名名錄 | https://puma-academic.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| puma-academic | 系館點位與署名者 | https://puma-academic.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| unicourse | 跨校查課與累計修課排行 | https://unicourse.observe.tw/ | 1600 × 1000 | 2026-12-04 |
| unicourse | 課程歷年修課人數 | https://unicourse.observe.tw/courses/15051 | 1600 × 1000 | 2026-12-04 |
| unicourse | 大專校院課程網站總覽 | https://unicourse.observe.tw/landscape | 1600 × 1000 | 2026-12-04 |
