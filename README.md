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
- 正式版本由 `package.json` 和 `src/release.mjs` 确定。发布新版本后更新版本、锁文件、安装包和便携包的字节数与摘要，并运行 `npm run verify:release`。截图和指南按发布标签核对，更新 `public/credits.txt`。本地预览启动后，运行 `node scripts/share.mjs` 刷新分享卡片，再构建一次。
- 四张导览图来自 Windows x64 便携版的独立 WebView2 窗口，尺寸为 1152 × 768，按两倍分辨率捕获。仅使用虚构文件、路径和生成的风景图。创建和解压截图停在确认之前。素材与使用许可见 [credits.txt](public/credits.txt)。

## 部署

网站与应用各自维护独立仓库。源码位于本站 main 分支。GitHub Pages 发布 gh-pages 分支根目录，内容为 `dist/`，保留 CNAME 和 .nojekyll。DNS 别名 qingzip 指向 qing-yi-5427.github.io，Pages 强制使用 HTTPS。

运行 `npm run verify:site` 会校验 HTTP 跳转、线上资源与本次构建的 SHA-256、站内链接和各页的规范网址。GitHub Actions 的 Verify live showcase 可手动执行完整线上检查并保存验收记录。

## 搜索引擎提交

Google Search Console 和必应网站管理员工具使用 [网站地图](https://qingzip.qyvega.top/sitemap.xml)。请保留 `public/` 中的 Google 和 IndexNow 公开验证文件，以及 `scripts/build.mjs` 写入主页的必应验证标记。部署后，运行 `npm run indexnow -- --check` 可检查线上 IndexNow 验证文件、网站地图及每页规范网址。确认内容已更新后，运行 `npm run indexnow` 向 IndexNow 提交中英文页面。HTTP 回执及网址保存在 `qa-output/indexnow.json`。搜索引擎收到通知后仍需自行决定是否抓取和收录。
