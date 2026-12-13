# STARDUST

[个人网站](https://stardustlc666.github.io/home/) · [GitHub 主页](https://github.com/STARDUSTLC666) · [项目索引](https://stardustlc666.github.io/home/#ecosystem)

这里收录我维护的 DeepSeek Harness 插件、插件套件和 AI 日报。点开作品能看实际界面、使用说明和源码。安装前可以在桌面版与 Web 版之间切换，复制对应命令。

## 使用

- 按 `/` 搜索项目，支持同时输入多个关键词。地址栏会保留筛选条件。
- 在详情里点链接图标分享项目。例子见 [引文库](https://stardustlc666.github.io/home/#project/dsh-cite)。
- 在项目详情打开工作台截图可以放大。按 Esc 先收起截图，再返回列表。
- 页面跟随系统主题与减少动态效果的偏好，也可以单独切换。

## 本地预览

这是静态站点，无需安装依赖或构建。用本机的 HTTP 服务打开项目根目录即可。例如在仓库根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，然后浏览 [本地页面](http://127.0.0.1:8000/)。

## 维护

- `projects.js` 保存项目名、用途、包名和套件归属。带 `cover` 的项目按文件中的顺序出现在首页画廊。
- `assets` 存放本地插画，`screens` 存放隔离配置下的 DSH Web 示例截图。用 `node scripts/covers.mjs` 重建作品封面。海岸插画和字标与 [GitHub 主页](https://github.com/STARDUSTLC666/STARDUSTLC666/blob/main/scripts/build-assets.mjs) 共用绘图脚本。
- 打开项目时才读取 GitHub 星标、npm 版本和近 30 天下载量。请求失败时保留本地介绍、安装命令和源仓库链接。搜索词和主题偏好无需提交到后端。
- 用 `node scripts/check.mjs` 检查项目、资源与站内链接。站点通过 GitHub Pages 从 main 分支根目录发布。
