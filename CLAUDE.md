# Claude 初始化文档

## 项目概览
这是一个基于 `Astro 5` 的纯静态个人博客仓库（`output: 'static'`），视觉风格以《物语系列》战场原黑仪与西尾维新官网原稿用纸为灵感重构。站点基础配置在 `astro.config.mjs` 与 `src/data/site.ts`。仓库主要工作内容是维护博客文章、页面、样式和静态数据。

## 目录约定
- `src/content/posts/`：博客文章 Markdown（Schema 定义在 `src/content.config.ts`，日期默认按 `Asia/Shanghai` 解析）。
- `src/data/`：站点配置 `site.ts`、友链 `link.yaml`、追番数据 `bangumis.json`。
- `src/pages/`：首页原稿断片交互页、博文阅读页（`/posts/[slug]/`）、时间轴、分类、标签、追番、友链、关于、404、静态全文检索 `search.json.ts` 与订阅 `atom.xml.ts`。
- `src/layouts/`、`src/styles/`、`src/utils/`：主布局（含 View Transitions 过场演出、简繁切换、全文搜索弹窗）、全局样式与文章处理工具。
- `public/img/`、`public/static/`：静态图片、本地 `JetBrains Mono` 字体与站点校验文件。
- `.github/workflows/`：GitHub Pages、仓库镜像、IndexNow 自动化流程。

## 常用命令
- `npm install`：安装依赖，建议使用与 CI 一致的 Node 20+。
- `npm run dev`（或 `npm run server`）：启动本地 Astro 开发服务器。
- `npm run build`：生成纯静态站点到 `dist/`，这是最基本的变更校验步骤。
- `npm run preview`：预览 `dist/` 静态构建产物。

## Claude 工作约束
- 优先修改源文件，不要提交 `dist/`、`.astro/`、`node_modules/` 等生成产物。
- 修改文章时，保持现有 front matter 风格，常见字段包括 `title`、`date`、`tags`、`categories`、`keywords`、`cover`、`description`，以及可选的 `abbrlink` 与首页断片句 `fragment`。
- 修改 YAML 时使用 2 空格缩进，尽量保持现有字段顺序和注释。
- 保持旧站 URL 兼容：无 `abbrlink` 的文章按 `crc32(UTF-8 title)` 生成 `/posts/<slug>/`，标签 URL 将空格/下划线转为 `-`，Gitalk 评论 ID 使用 `md5('/posts/<slug>/')`。
- 这个仓库没有单元测试框架，默认用 `npm run build` 作为最低验证标准；涉及页面或样式时，再配合 `npm run dev` / `npm run preview` 做人工检查。

## 提交与变更风格
提交信息通常较短，内容更新多为简洁中文摘要，依赖升级多为 `Bump ...`。单次提交应尽量只处理一个主题，避免把文章、配置、脚本改动混在一起。

## 部署与安全
推送到 `main` / `hitagi` 会触发 GitHub Pages 构建发布。不要把密钥直接写入配置文件，敏感信息应通过环境变量注入（例如构建时传入 `GITALK_TOKEN`）。涉及工作流或部署配置的修改，需要特别谨慎并说明影响范围。
