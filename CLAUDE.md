# Claude 初始化文档

## 项目概览
这是一个支持**构建时双主题切换**的纯静态个人博客仓库：默认采用以《物语系列》战场原黑仪与西尾维新官网原稿用纸为灵感的 **Astro 5 (`monogatari`)** 主题，同时完整保留原有的 **Hexo 8 + Butterfly (`butterfly`)** 主题。两套主题共享同一份 `source/` 内容源，构建产物统一输出到根目录 `public/`。

## 目录约定
- `blog.config.json`：根目录主题切换开关（`"theme": "monogatari"` 或 `"butterfly"`），可被环境变量 `BLOG_THEME` 临时覆盖。
- `tools/theme-runner.mjs`：统一调度脚本，负责同步 `source/` 静态资源白名单并按主题执行 `dev` / `build` / `preview` / `clean`。
- `source/`：**全站唯一内容源**。
  - `source/_posts/`：全部 Markdown 博文（日期默认按 `Asia/Shanghai` 解析）。
  - `source/_data/`：友链 `link.yaml`、追番数据 `bangumis.json` 等。
  - `source/img/`、`source/static/`：封面图片、书背透明立绘（`img/works/`）、本地 `JetBrains Mono` 字体及站点验证文件。
- `themes/monogatari-astro/`：新版 Astro 5 主题工作区（独立 `package.json`、`astro.config.mjs` 与 `src/`）。
- `_config.yml`、`_config.butterfly.yml`、`scaffolds/`、`scripts/`：原有 Hexo + Butterfly 配置与 `GITALK_TOKEN` 替换脚本。

## 常用命令
- `npm install`：在根目录单命令同时安装 Hexo 与 `themes/monogatari-astro` 工作区依赖（适配 Vercel 默认安装行为）。
- `npm run dev`（或 `npm run server`）：启动当前主题的本地开发服务器。
- `npm run build`：按 `blog.config.json` 构建纯静态站点到 `public/`。
- `npm run build:monogatari` / `npm run build:butterfly`：临时指定主题构建到 `public/`。
- `npm run preview`：本地预览 `public/` 静态构建产物。

## Claude 工作约束
- 优先修改源文件，不要提交 `public/`、`dist/`、`.astro/`、`.synced-public/`、`db.json`、`node_modules/` 等生成产物。
- 修改或新增文章统一放在 `source/_posts/`，保持现有 front matter 风格（`title`、`date`、`tags`、`categories`、`keywords`、`cover`、`description`，可选 `abbrlink` 与 `fragment`）。
- 修改 YAML 时使用 2 空格缩进，尽量保持现有字段顺序和注释。
- 保持旧站 URL 兼容：无 `abbrlink` 的文章按 `crc32(UTF-8 title)` 生成 `/posts/<slug>/`，标签 URL 将空格/下划线转为 `-`，Gitalk 评论 ID 使用 `md5('/posts/<slug>/')`。
- 默认用 `npm run build` 作为最低验证标准；涉及公共配置或双引擎改动时，应同时验证 `BLOG_THEME=butterfly npm run build`。

## 提交与变更风格
提交信息通常较短，内容更新多为简洁中文摘要，依赖升级多为 `Bump ...`。单次提交应尽量只处理一个主题，避免把文章、配置、脚本改动混在一起。

## 部署与安全
实际站点通过 Vercel 构建发布（根目录 `npm install` + `npm run build`，输出目录 `public/`）。不要把密钥直接写入配置文件，敏感信息通过环境变量注入（例如构建时传入 `GITALK_TOKEN`）。
