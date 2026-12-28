# 项目长期约定（Dingshengda机械官网 / Hugo）

- 品牌统一 `Dingshengda机械`，不引用 Yaoda机械；站点语言 zh（默认）/ en，由 `data/*.yaml` 与 `data/en/*.yaml` 驱动。
- 设备详情视频统一位置：标签栏下方、产品参数上方，居中、完整显示（`object-fit: contain`，宽约 560px）；配置字段 `videoInline` + `videoPoster`（中英文两份数据文件同步）。
- 微信收到的视频多为 HEVC（Chrome 不支持），上架前必须转码 H.264/AAC + faststart；封面从新视频抽帧；URL 末尾加 `?v=YYYYMMDD` 防浏览器缓存。
- **视频编号速查表**：项目根目录 `视频编辑序号.md` 维护 01–09、15、17 设备视频与 10–14 GMT 托板检测视频的序号、文件路径、封面、中英文配置行号与目标页面（16 号 QT4-15S 已删除，序号不复用）。序号只增不改；用户说「替换第 X 号视频」时按此表定位，更新后同步维护该表。
- 模板注意：`layouts/_partials/machine-detail-panel.html` 中 `videoInline` 被 `{{ with $detail.tabs }}` 包裹，机型若无 `tabs` 数据则视频不会渲染；新增机型需同时在 `data/{,en/}machines.yaml` 建 detail 和 tabs。
- 不要直接编辑 `public/`，它是 Hugo 构建产物；改完 `data/*.yaml` 后运行 `hugo --gc --cleanDestinationDir`（或本地 `hugo server` 自动刷新）。
- 联系表单由自建 FormRoute 服务承载：后台 `https://form.dsdm.cc.cd/dashboard`，提交地址配置在 `hugo.toml` 的 `params.contactForm.action`；根目录 `layouts/_partials/contact-form.html` 覆盖主题同名模板，前端提交脚本 `static/js/formroute.js`，蜜罐字段默认 `_gotcha`。更换表单只需改这一行 action 后重新构建；邮件通知由后台表单 `email_config` 决定，后台面板不支持编辑已有表单，可用 `PUT /api/forms/:id` 局部更新。
- Cloudflare Workers 部署若报 `npx hugo` / `could not determine executable to run`：原因是缺少显式 Wrangler 配置，auto-config 注入了错误的 npm 命令；Hugo 是 Go 二进制，Cloudflare 构建镜像自带 `hugo` 命令。用户于 2026-12-27 取消了自动新增 `wrangler.jsonc` 与 `.gitignore` 的修复，当前仓库仍无 Wrangler 配置文件。
