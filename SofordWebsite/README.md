# Soford 官网（外贸英文站）

## 2026-12-14 第七至十四阶段本地版本

以下说明优先于下方早期记录。官网仍为静态入口，商品页可由 API 使用同一份嵌入的 product.html 输出快照首屏与分享标签。商品页模板更新后需要重建 API。线上操作不属于本次验收。

- ERP 商品编辑页新增官网可选规格与译文。每行一个完整组合，例如 `Black 20mm | 1`，编号指向前六张图。只有共用价格、起订量的真实组合才适用。译文格式为 `zh | Title | 标题`、`zh | Description | 简介` 或 `zh | Color | 蓝色`。保存后按原流程手动同步。旧快照不会自动增加阶梯、译文或选项。
- ERP 官网页维护运营内容，按列表顺序、语言、标识和暂停状态选择。保存资料直接更新该配置。推荐和标签按公开商品 ID 匹配，不能用来发布草稿。未配置时保留分类样例。通知开关控制 ERP 询盘角标。
- 目录联想使用 `view=suggest`，分页新增 size、min、basis。min 到 price 比较起始单价。数值筛选先选同一币种和销售单位，例如 USD/Piece。收藏最多 20 款，询价清单最多 12 款。草稿与选择存于当前标签页，附件不进入浏览器存储。请勿在公用设备保留含个人信息的标签页。
- 询盘支持一张 512 KiB 以内的 PNG。备份需包含数据目录下的 inquiry-*.png 和 inquiries.json。附件通过登录后的 ERP 下载。支持旧版留言和新增 lines，结构化明细按当前发布版本校验。相同内容重试在支持 Web Crypto、可用会话存储和记录仍保留时沿用 requestId。
- 两份 Nginx 模板增加 product.html 和 sitemap.xml 的代理入口。Website__PublicBaseUrl 应设为官网完整根路径，默认 https://stepnex.cn/soford/，独立域名必须改成自身根路径。静态资源、API、ERP 和反代配置需配套。原本地 5180 使用 5153，其余有端口的本地预览使用同源代理。
- 可选浏览器检查脚本为 `node SofordWebsite/scripts/verify-local.mjs`。需 Edge 和 playwright-core，PLAYWRIGHT_CORE 可指定模块绝对路径。SOFORD_PREVIEW 指向有商品的隔离同源入口。脚本只读，外部图片用占位图，默认检查 http://127.0.0.1:5187/。


2026-10-28 当前商品发布方式见 [一键同步说明](../docs/10-官网商品一键同步-2026-10-28.md)：ERP 保存后需明确同步，官网读取上次确认的列表和详情版本。

发布更新（2026-10-27）：R1–R8 实现修复已提交；代码版本 e9de0e8 的 CI、官网/ERP/API 部署、登录和询盘闭环验收通过（后端 120、官网 15、ERP lint/build）。当前状态以 [09 发布记录](../docs/09-发布记录-2026-10-27.md) 为准，以下旧问题描述保留为检查基线。

静态页面，无需构建。商品目录不单独保存，打开页面时向 ERP 读取同一份 `products.json`。

2026-10-27：官网 13 项、后端 120 项测试及 ERP lint/build 通过；[检查记录 R1–R8](../docs/08-官网与ERP检查-2026-10-27.md) 仍待修复。当前工作区与线上部署尚未验收，执行路线见 [下一阶段计划](../docs/05-下一阶段计划.md)。

| 文件 | 说明 |
|------|------|
| `index.html` | 首页：主视觉、产品线、热销款、应用场景、优势、合作流程、FAQ、询盘表单 |
| `products.html` | 产品目录：分类筛选、搜索、排序。卡片进入 `product.html?id=` |
| `product.html` | 商品独立页：图库、规格、从 ERP 同步的详情正文、询盘。默认在当前窗口打开，返回目录时恢复筛选、加载数量和浏览位置 |
| `assets/site.js` | 页面逻辑、产品线文案（`CATEGORIES`）。联系人和公司资料优先读 ERP 的 `/public/site`，`SITE` 只在接口不可用时兜底 |
| `assets/i18n.js` | 界面语言。页头下拉切换，记在本机；商品标题仍用 ERP 原文 |
| `assets/i18n-extra.js` | 外贸常用语：西班牙语、葡萄牙语、法语、德语、俄语、阿拉伯语 |
| `assets/site.css` | 样式 |
| `assets/shop.js` | 快捷询价、对比、筛选面板、最近浏览、图库和草稿。随静态资源一起发布，在 site.js 之前加载 |

## 2026-12-14 官网浏览与询价

- ERP「官网」可设置 HTTPS 首页主图，留空使用商品图。商品编辑页的「官网分类」可覆盖自动识别。原有已发布版本保持不变，重新同步该商品后才会采用新分类。
- `GET /public/products` 保留原数组。指定 `view=home` 返回首页所需的分类摘要和样例，`view=product&id=…` 返回单品、正文和相关推荐，`view=list&offset=0&limit=24` 返回分页结果。新官网遇到旧版数组接口时继续使用本地筛选。
- 列表支持 cat、thick、q、material、color、use、price、moq、sort。price 是起始单价上限，moq 是起订数上限，均按商品原币种和单位比较，不做汇率或单位转换。厚度按规格内明确列出的毫米数值匹配。
- 对比和最近浏览各保留最多 4 款。询价草稿、浏览和对比数据暂存于当前标签页的 sessionStorage，提交成功清除对应草稿。合并询价沿用单条询盘接口，商品栏列出公开 ID，留言带各款 ID 与短标题，不关联单一商品。
- 部署时同时更新 HTML、assets、API 和 ERP。验收可用 390px 与 1024px 测试筛选、排序、加载更多与返回，再核对详情切图、语言切换、对比和索样。

## 商品数据

官网和 ERP 用同一份商品库：`SofordRepApi/App_Data/products.json`（服务器上若设置了 `Soford__DataPath`，则是该目录下的 `products.json`）。每条商品的 websitePublication 保存已同步列表和详情；页面继续请求 `/public/products`、`/public/products/{id}`，不维护第二份静态目录。ERP 保存后点击「一键同步官网」，刷新官网看到新版本。

新流程只展示已同步版本。标题仍会清理批发用语、按关键词归类，但手动同步按商品身份展示，同名不同商品不再自动去重。官网同步无需 Alibaba 授权，不受其上架状态限制；需要有效标题、图片、价格、起订量、币种、单位和详情。失败保留上次版本。

升级为旧规则下已展示的商品保留初始版本及原链接，旧隐藏商品保持隐藏；标记「系统迁移」。后续普通保存不改变官网，管理员可同步、预览或官网下架。历史 10-27 的 online/标题去重统计只作旧规则快照，不能作为新同步结果。

公开 DTO 保留币种，交期使用 leadTimeDays；没有天数时提示确认。同步版本中的字段仍按现有安全规则转义和清洗。

Nginx 需要把 `/public/products`（stepnex 路径是 `/soford/public/products`）反代到 API，和询盘一样。本地预览也要先启动 API。

## 上线前需要确认

- 公司名、地址、国际站链接、多位联系人，以及首页付款 / 样品 / 起订 / 交期 / 贸易条款 / 质保文案，在 ERP「官网」页修改并保存。未保存过时接口返回现有默认联系人；业务说明留空则继续用网站自带的多语言文案。
- 首页业务承诺的内置译文仍是：30% 电汇定金、样品费首单抵扣、青岛 FOB、核对后报价、上述起订量与交期、SGS / REACH 及 6–8 年质保。`claimsVerified` 为 `true`。
- 询盘表单直接向 `/public/inquiries` 提交，ERP 登录后在「询盘」查看、搜索、分页和处理；所有已登录用户共享询盘。表单无邮件自动发送功能，「用邮件回复」仍打开业务员的邮件客户端。
- 当前路径部署入口配置为 `https://stepnex.cn/soford/`，使用 `deploy/nginx/snippets/stepnex-soford-website.locations.conf`，将 `/soford/public/products`（含商品 ID 子路径）、`/soford/public/site` 和 `/soford/public/inquiries` 代理到 API 的 `/public/*`。`Website__AllowedOrigins` 填 `https://stepnex.cn`（不带路径），`AllowedHosts` 包含实际域名；如用 www 则另加来源和主机名。询盘有按 IP 限流及蜜罐。
- `deploy/nginx/soford-website.https.conf` 是独立域名模板；域名方案需另行确认，路径部署说明目前把 `www.soford.cn` 保留给国际站。本轮未验证线上实际部署。
- 商品图片直接引用 Alibaba CDN（alicdn.com）。

本地预览：

```powershell
python -m http.server 5180 --directory SofordWebsite
```

同时运行 API（`dotnet run --project SofordRepApi --urls http://localhost:5153`）和 ERP 前端（在 `WebSofordRep` 中执行 `npm run dev`）。本地 5180 端口下，商品、资料和询盘走 `http://localhost:5153/public/*`；`/soford/` 路径部署走同源 `/soford/public/*`；独立域名根路径部署走同源 `/public/*`。如改端口或主机名，同步检查 site.js 的接口地址计算及 API 的 `Website:AllowedOrigins`。

提交成功后显示已接收并清空表单；失败保留输入，限流和无法连接时显示具体提示。超时表示无法确认是否已收件，应先确认，避免重复发送。

询盘保存于 API 数据目录的 `inquiries.json`，官网资料保存于 `website-profile.json`，两者都要随业务目录备份并演练恢复。询盘当前最多 20,000 条，超出淘汰最早记录，包括尚未处理的记录；当前没有内置导出/归档，容量提醒、导出及归档为待办，实施前保留文件备份。

## 2026-10-27 历史检查基线（后续修复见页首）

- R1：商品单位等普通字段必须统一转义，不能直接插入 HTML。
- R4/R5：当前运营也能修改官网资料；FAQ 覆盖只影响对应回答，公司名、首屏和其他业务区块尚未全站统一。
- R6：官网资料与询盘缺少版本冲突检查，多人保存可能覆盖。
- R7：带 lang 参数的链接会覆盖语言切换选择；标题、详情、规格值及 ERP 覆盖 FAQ 不会自动翻译。
- R8：资料页缺少未保存提醒、加载错误重试及保存期间的编辑保护。

详细复现和验收见检查记录；官网可见/发布、商品分类与推荐管理、询盘协作、SEO 为后续能力。

检查官网脚本与表单回归行为（无需安装 npm 依赖）：

```powershell
node --check SofordWebsite/assets/shop.js
node --check SofordWebsite/assets/site.js
node --check SofordWebsite/scripts/detail-html.mjs
node --test SofordWebsite/tests/*.test.mjs
```

上线验收：修复上述问题并确认最终提交 CI 后，在服务器执行 `nginx -t`；逐一核对目录、单商品详情、公司资料接口和静态页。再提交明确标记的测试询盘，在 ERP 核对来源、产品、内容、状态、备注与角标，记录测试数据处理方式。现有部署脚本遗漏 public/site 验收，且部分请求失败被忽略，脚本退出 0 不能代替完整验收。步骤见 [Ubuntu 部署说明](../deploy/DEPLOY_UBUNTU.md)。
