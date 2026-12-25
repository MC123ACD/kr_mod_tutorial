# kr_mod_tutorial

基于 [Fumadocs](https://fumadocs.dev) 和 Next.js 的中文文档站，内容为《王国保卫战》PC 版一、二、三代修改教程。

## 本地开发

```bash
npm install
npm run dev
```

打开 http://localhost:3000，即可看到主页。

其他常用命令：

```bash
npm run build      # 生成静态站点到 out
npm run preview    # 用本地静态服务器预览 out（未设置 basePath 的构建）
npm run types:check
```

本项目使用 Next.js 静态导出，`npm start`（`next start`）不适用。

## 目录结构

- `content/docs/`：文档正文（MDX），侧边栏顺序由各目录的 `meta.json` 控制。
- `content/site/`：主页、关于、许可证等站点页面（MDX）。
- `public/media/`：文档引用的图片。
- `app/`、`components/`、`lib/`：站点代码。站点名称在 `lib/shared.ts` 中修改，顶部标签页在 `lib/layout.shared.tsx` 中配置；GitHub 链接由 Pages 工作流按当前仓库自动设置，本地开发时使用 `shared.ts` 中的默认值。
- `index.md`、`总结/`、`第 1 节 - 语法/`、`第 2 节 - 修改基础/`、`site-lib/`：迁移前的 Obsidian 源文件和资源，保留作参考，不参与站点构建。旧版编辑说明见 `README.md`。

## 文档路由

| 路径 | 内容 |
| --- | --- |
| `/` | 主页（导言与免责声明） |
| `/docs` | 文档索引 |
| `/about` | 关于（作者信息与相关链接） |
| `/license` | 许可证 |
| `/docs/setup`、`/docs/vscode` | 配置环境、VS Code 使用 |
| `/docs/type-annotations`、`/docs/style-guide` | 类型注解、代码风格指南 |
| `/docs/syntax/...` | 第 1 节 - 语法 |
| `/docs/modding/...` | 第 2 节 - 修改基础 |
| `/docs/reference/...` | 总结 |

## 部署到 GitHub Pages

[deploy-pages.yml](.github/workflows/deploy-pages.yml) 会在推送到 `main` 时自动构建并发布到 GitHub Pages，也可以在 Actions 页面手动触发。

首次部署前，在仓库的 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**。

- 项目站点地址：`https://<owner>.github.io/<repo>/`；如果仓库名是 `<owner>.github.io`，站点位于根路径。
- 工作流会根据仓库名自动设置 `NEXT_PUBLIC_BASE_PATH`，并据此生成 `NEXT_PUBLIC_SITE_URL`。
- 构建输出目录是 `out/`，工作流会生成 `.nojekyll` 并上传该目录。
- 如果 Pages 之前指向旧分支（例如 `Course`），切换到 **GitHub Actions** 后旧分支发布会被替换。
- 本地预览带 basePath 的构建时，需要让静态服务器挂载在相同的子路径下。

## 许可

文档内容采用 CC BY-NC-SA 4.0 协议，详见 `/license`。
