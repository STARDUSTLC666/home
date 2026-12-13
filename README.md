# STARDUST

[个人网站](https://stardustlc666.github.io/home/) · [GitHub 主页](https://github.com/STARDUSTLC666) · [项目索引](https://stardustlc666.github.io/home/#ecosystem)

这里收录我维护的 DeepSeek Harness 插件、插件套件和作品实例。点开作品能看实际界面、使用说明和源码。安装前可以在桌面版与 Web 版之间切换，复制对应命令。

## 作品实例

- [《星环》短片](https://stardustlc666.github.io/home/#film) 用 Remotion 渲染 360 帧动画，配乐由合成器生成。首次播放时才请求视频。
- [分镜手记](https://stardustlc666.github.io/home/#slides) 用 dsh-ppt 导出五页 PPTX 和 HTML 放映稿。网页预览取自 HTML 放映稿。下载 PPTX 可以修改文字和演讲备注。
- [互动星环](https://stardustlc666.github.io/home/#orbit) 与短片共用 `orbit.js`。拖动星球或用方向键调整倾角，切换三种色调。离屏时暂停绘制。

## 使用

- 按 `/` 搜索项目，支持同时输入多个关键词。地址栏会保留筛选条件。
- 在详情里点链接图标分享项目。例子见 [引文库](https://stardustlc666.github.io/home/#project/dsh-cite)。
- 在项目详情打开工作台截图可以放大。按 Esc 先收起截图，再返回列表。
- 页面跟随系统主题与减少动态效果的偏好，也可以单独切换。

## 本地预览

这是静态站点，无需安装依赖或构建。用本机的 HTTP 服务打开项目根目录即可。例如在仓库根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，然后浏览 [本地页面](http://127.0.0.1:8000/)。

## 维护

- `projects.js` 保存项目名、用途、包名和套件归属。带 `cover` 的项目有工作台截图或输出样例。高星区按 GitHub 星标排序，保留前六个项目。
- `assets` 存放本地插画，`screens` 存放隔离环境下的工作台示例与 FFmpeg 分镜总览。用 `node scripts/covers.mjs` 重建作品封面。海岸插画和字标与 [GitHub 主页](https://github.com/STARDUSTLC666/STARDUSTLC666/blob/main/scripts/build-assets.mjs) 共用绘图脚本。
- 首页和详情共用一次 GitHub 星标请求。离线时展示带日期的星标快照。打开项目后才读取 npm 版本和近 30 天下载量。搜索词和主题偏好无需提交到后端。
- 用 `node scripts/check.mjs` 检查项目、资源与站内链接。站点通过 GitHub Pages 从 main 分支根目录发布。

### 更新素材

海岸场景由个人主页仓库的脚本生成。在该仓库执行 `node scripts/build-assets.mjs --website ../home/assets` 可同时重建横幅和网页分层插图。更新星标快照时，在本仓库调整 `projects.js` 的六个星数与 `index.html` 日期，用亮色主题将高星区的六个项目卡片截为宽版与窄版，更新个人主页的 `assets/featured` 目录，并同步个人主页 README 中的项目顺序、图片说明与日期。

短片源文件见 [film.jsx](examples/film.jsx)，合成音轨源文件见 [score.mjs](examples/score.mjs)。复现视频需要 Remotion 4、React 和 FFmpeg，运行站点不依赖这些工具。以下命令在本地 Remotion 工程根目录执行，保留源文件的相对目录结构。

```bash
npx remotion render examples/film.jsx Orbit silent.mp4 --codec=h264 --crf=19
node examples/score.mjs | ffmpeg -f f32le -ar 48000 -ac 2 -i - -i silent.mp4 -map 1:v -map 0:a -c:v libx264 -crf 24 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart examples/orbit.mp4
```
