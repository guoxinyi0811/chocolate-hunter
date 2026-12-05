# Chocolate Hunter

极简加拿大巧克力目录。React + TypeScript + Vite，无运行时后端依赖。

## 开发

Node.js 24：`npm ci`、`npm run dev`。验证：`npm test`、`npm run build`。生产预览：`npm run preview`。

## 维护内容

编辑 `src/data/catalog.json`。品牌、产品、奖项独立于界面；保留已有 ID，避免丢失用户勾选关联。产品奖项数组支持多个赛事、年份和奖牌。每个奖项必须有官方 `source` 链接。无完整单品资料的品牌保留空列表，用户可自行添加，不推测产品名称或奖项。

首批品牌来自用户提供的加拿大调研资料，剔除了其中的海外品牌 ChocoMe 和 Coppeneur。具体获奖产品来自 2026 International Chocolate Awards 加拿大赛和世界赛官方名单。Steven Tran 的四款风味来自用户资料。品牌介绍沿用用户资料；不表示实时库存、完整产品目录或独立核实的地址。官方奖项以自绘奖章及赛事文字呈现，不使用赛事官方商标。

2026-12-05 扩充：53 个品牌、369 款产品、613 条奖项记录。补充 AoC 2018–2026 和 ICA 2023–2026 可读取的官方获奖名单；不是全部历史奖项。出处见每条奖项的 source 与 `data/award-sources.json`。不同赛区、年份单独记录；相同名称归并，名称不同但可能同配方的产品仍需人工核对。保留首版全部产品 ID，并通过回归测试保证旧尝味记录可读。

50 个品牌使用本地保存的品牌图片，`imageSource` 记录来源。Choc Oh! 与 Finnia 使用品牌在 Ontario Made 的厂家资料图片，其余来自官网。Common Ground Cacao、Habitual 暂未取得可用图片；Wild Sweets 原官网已显示不同品牌，未采用该标识。这三家暂用豆形图标。白色官方标识通过 `imageBackground` 设置深色衬底，不修改图案。

更新奖项：依次运行 `node scripts/collect-awards.mjs`、`node scripts/collect-aoc.mjs`、`node scripts/enrich-awards.mjs`。下载和匹配审计保存在忽略提交的 `.research/`。审核未匹配品牌、年份和产品归属后再提交；不要将其他国家同名品牌自动归并。图片采集器保留已有审核图片；`scripts/finalize-images.mjs` 存放已核对的图片覆盖来源。图片更新后运行测试与构建，PWA 缓存会随内容变化更新。

## 个人记录

当前设备 `localStorage` 存储已尝 ID 和自定义产品。设置中可导出 JSON 备份，导入时验证后合并。记录不会上传到 GitHub 或托管端；不同设备不会自动同步。未来可以替换 `src/records.mjs` 及 App 内存储适配层接入数据库。

## 页面和部署

品牌独立 URL：`/#/brand/<id>`，支持直接打开、刷新和浏览器返回。部署 `dist/` 到任意 HTTPS 静态托管；GitHub Actions 自动验证测试与构建。Sites 配置在 `.openai/hosting.json`。

GitHub Pages 使用 `.github/workflows/pages.yml`，每次推送 `main` 自动测试、构建并发布。仓库 Settings → Pages 的 Source 需设置为 GitHub Actions。相对资源路径和 hash 路由支持 `/chocolate-hunter/` 子目录；PWA 与离线缓存限定在这个子目录。GitHub Pages 网址为 `https://guoxinyi0811.github.io/chocolate-hunter/`（以部署成功为准）。从 Sites 迁移时，先在旧网站导出备份，再在新网址导入；两者的浏览器存储独立。

PWA manifest、192/512px 图标及构建生成的 service worker 支持添加到主屏幕与离线打开。先在线访问以缓存，主屏幕安装方式取决于浏览器。私人 Sites 的登录由托管服务负责，安装应用不会绕过登录。

`scripts/import-seed.mjs` 为首批导入脚本，依赖原始附件，只作为来源追溯；日常直接维护 JSON。`scripts/build-offline.mjs` 在构建后用内容哈希生成缓存版本。
