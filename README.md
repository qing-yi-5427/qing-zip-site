# qing-zip

[官网](https://qingzip.qyvega.top/) · [应用源码](https://github.com/qing-yi-5427/qing-zip) · [下载稳定版](https://github.com/qing-yi-5427/qing-zip/releases/latest)

Windows 本地压缩与解压工具 qing-zip 的中英文产品网站和使用指南。

## 开发与验收

使用 Node.js 24，在仓库根目录运行以下命令。

```powershell
npm ci
npm run build
npm run preview
```

访问 http://127.0.0.1:4173/ 。另开终端，运行 `npm test`。默认使用本机 Edge，无需启动 qing-zip。完整的 Windows 浏览器检查可使用以下命令。

```powershell
npx playwright install firefox webkit
$env:SITE_BROWSERS = 'edge,firefox,webkit'
npm test
npm run verify:release
```

如果只安装了 Playwright Chromium，可以设置 `SITE_BROWSERS=chromium`。将 `SITE_URL` 设为 `https://qingzip.qyvega.top/` 可在公网上跑同一套测试。截图和 JSON 存入被 Git 忽略的 `qa-output/`。触摸为浏览器模拟。校验脚本读取两个正式下载并逐包核对 SHA-256，不安装程序。

## 内容与更新

- `src/home.mjs`、`src/demo.mjs` 和 `src/guides.mjs` 保存双语内容。正文、截图、下载和校验值在构建时直接写入 HTML。动画使用 Canvas 和 CSS，示例不会读取用户文件。网站不依赖第三方 CDN。
- `src/release.json` 保存离线构建用的版本、大小和摘要。运行 `npm run sync:release` 读取最新正式版，核对 GitHub 的摘要、同名校验文件、实际字节数和两个包的 SHA-256，全部通过后才替换快照。再运行 `npm run build`。仅校验可用 `npm run verify:release`。遇到匿名 API 限流时，可在已登录 GitHub CLI 的 PowerShell 会话中使用 `$env:GH_TOKEN = gh auth token`，完成后移除该临时环境变量。构建产物不包含令牌。
- 中英文首页加载时各请求一次公开 API。浏览器只比较正式版、资产名称、链接、大小、包摘要和校验文件摘要，不会自动下载程序。限定 `vX.Y.Z`，仅接受更高版本。数据不完整、请求失败或超过 4.5 秒时沿用静态页面。浏览器检查只更新当前页面。禁用脚本仍可直接下载静态版本。
- 运行 `npm run test:release` 检查解析和异常处理。启动预览后，运行 `npm run test:downloads` 模拟双语升级、超时、限流和回退。原有 `npm test` 检查界面和交互。
- 导览截图、分享图和素材来源保留原版本记录。替换这些素材时检查 `public/credits.txt`，在本地预览启动后运行 `node scripts/share.mjs` 并重新构建。
- 四张导览图来自 Windows x64 便携版的独立 WebView2 窗口，尺寸为 1152 × 768，按两倍分辨率捕获。仅使用虚构文件、路径和生成的风景图。创建和解压截图停在确认之前。素材与使用许可见 [credits.txt](public/credits.txt)。

## 部署

网站与应用各自维护独立仓库。切换前，GitHub Pages 发布 `gh-pages` 分支根目录。自动化流程从本站 main 构建 `dist/`，保留 CNAME、.nojekyll 和搜索引擎验证文件。请保留自定义域名 qingzip.qyvega.top 和 HTTPS 设置。

### 首次启用

1. 将两个补丁分别合入官网和应用的 main 分支。先在官网手动运行 **Publish verified release**。默认只构建、测试和上传 Pages 构件。确认通过后再切换发布源。
2. 创建仅安装到 `qing-yi-5427/qing-zip-site` 的私有 GitHub App。授予仓库 Contents 读写权限，供 [repository_dispatch](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event) 使用。在应用仓库 `qing-zip` 的 Actions 变量中保存 `QING_SITE_CLIENT_ID`，在 Actions 密钥中保存 `QING_SITE_PRIVATE_KEY`（完整 PEM）。不要将私钥放入源码或网站。
3. 在应用仓库将变量 `QING_SITE_NOTIFY` 设为 `true`，在 main 手动运行 **Notify qing-zip website**。检查官网是否收到 `qing-zip-stable` 并通过测试。跨仓库通知只传标签，官网自行读取最新正式版。
4. 官网 Settings → Pages → Source 选择 [GitHub Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)，确认 github-pages 环境允许 main。将官网 Actions 变量 `QING_SITE_DEPLOY` 设为 `true`。手动运行 **Publish verified release** 完成首次更新。检查自定义域名、HTTPS、中英文首页和下方线上验收。保留原 gh-pages 分支用于回滚。

### 后续发布与故障处理

- 发布前在草稿中上传 `qing-zip-X.Y.Z-setup.exe`、`qing-zip-X.Y.Z-portable.zip` 和各自同名追加 `.sha256` 的校验文件。每份校验文件使用小写 SHA-256、两个空格和完整文件名，支持 LF、CRLF 或无换行。发布正式版并标记为 Latest。
- 应用仓库监听 [release published](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release)，过滤草稿和预发布。发布标签应包含通知工作流。通过网页或本地 gh 发布即可。若以后用 Actions 默认 GITHUB_TOKEN 创建 Release，请在发布步骤显式调用通知工作流，参见 [GitHub 触发规则](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)。
- 不设定时轮询。通知最多尝试 3 次，官网同步最多尝试 5 次。下载校验、构建或浏览器测试失败时跳过部署，线上沿用上次成功部署。修复后可手动重跑。CI 在临时工作区同步快照，不回写 main。离线构建使用仓库中的快照，需要最新版本时先运行同步。
- 暂停时将两个开关设为 `false`，检查并取消仍在运行的部署。必要时将 Pages 发布源切回原 gh-pages 分支根目录。

运行 `npm run verify:site` 会校验 HTTP 跳转、线上资源与本次构建的 SHA-256、站内链接和各页的规范网址。GitHub Actions 的 Verify live showcase 可手动执行完整线上检查并保存验收记录。

## 搜索引擎提交

Google Search Console 和必应网站管理员工具使用 [网站地图](https://qingzip.qyvega.top/sitemap.xml)。请保留 `public/` 中的 Google 和 IndexNow 公开验证文件，以及 `scripts/build.mjs` 写入主页的必应验证标记。部署后，运行 `npm run indexnow -- --check` 可检查线上 IndexNow 验证文件、网站地图及每页规范网址。确认内容已更新后，运行 `npm run indexnow` 向 IndexNow 提交中英文页面。HTTP 回执及网址保存在 `qa-output/indexnow.json`。搜索引擎收到通知后仍需自行决定是否抓取和收录。
