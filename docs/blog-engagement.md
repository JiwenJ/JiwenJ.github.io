# 博客点赞、评论与阅读量

## 当前配置

已发布的博客文章默认在文末使用 [giscus](https://giscus.app/) 的文章表情和评论框。读者使用 GitHub 登录后，可在表情菜单中选择 👍、再次点击取消，或发表公开评论。站主可在 [GitHub Discussions](https://github.com/JiwenJ/JiwenJ.github.io/discussions) 管理讨论。浏览量继续使用不蒜子。

- 需要在仓库开启 Discussions，给 [giscus 应用](https://github.com/apps/giscus) 授予该仓库的访问权限。公开仓库和 Announcements 分类的 ID 位于 `config.yml`，无需向网站提供令牌。
- 讨论按文章路径严格匹配，例如 `blog/posts/dissys/`。第一条评论或表情会触发创建讨论。更改文章路径前，需考虑现有讨论的关联。
- `giscus.json` 仅允许正式站点、`http://127.0.0.1:1313` 和 `http://localhost:1313`。本地与线上共用讨论，登录后提交会公开发布。讨论中的原文链接始终使用正式网址。
- 单篇可通过 front matter 的 `comments: false` 关闭。草稿不加载，文章界面跟随语言和站点明暗模式。长文在接近文末时加载，可用 `#comments` 直接定位。
- 安装后可用 [giscus 分类接口](https://giscus.app/api/discussions/categories?repo=JiwenJ%2FJiwenJ.github.io) 核对授权。若返回 403 和 `giscus is not installed`，请检查应用的仓库选择。

## 备选方案（未启用）

Waline 的匿名点赞和计数与 GitHub 表情独立。若切换至此方案，请关闭 `config.yml` 中博客的 `comments` 级联设置，避免同时出现两套点赞入口。切换后的阅读量独立累计，不会自动继承不蒜子数据。

### 接入 Waline

1. 根据 [Waline 官方部署指南](https://waline.js.org/guide/get-started/) 部署服务端与持久数据库。匿名点赞使用文章计数接口，不需要显示评论区。
2. 将允许的站点域名配置为 `jiwenj.github.io`，并设置服务端 `SITE_URL`、`SECURE_DOMAINS`。参考 [服务端环境变量](https://waline.js.org/reference/server/env.html)。
3. 在 `config.yml` 中填写真实服务地址：

```yaml
params:
  blogEngagement:
    enabled: true
    serverURL: "https://your-waline-server.example"
```

4. 构建并发布 Hugo。数据库凭据只应保存在后端；页面配置只包含公开的服务地址。

接口契约核验自 [`@waline/vercel@1.43.4`](https://github.com/walinejs/waline/commit/c4b0f1ebb9a7970d36493d4c3580f3f43e098fa5)。使用其他版本时，请确认 article API 兼容。

### Waline 计数行为

- 文章路径 `.RelPermalink` 是计数键。变更文章 URL 后需要迁移计数。
- 阅读量是 PV：文章页每次加载后自增一次。列表页仅批量读取数值。
- 点赞与取消点赞等待服务器成功返回后更新数量；请求失败保留原状态并允许重试。
- `localStorage` 只保存当前浏览器是否点过赞。所有访客看到的总数来自共享后端。
- 此匿名接口不保证每个自然人只能点赞一次；换浏览器、清除数据或直接请求接口均可能重复计数。

### Waline 本地预览

预览配置应放在仓库外，例如 `/private/tmp/blog-engagement-preview.yml`：

```yaml
baseURL: "http://127.0.0.1:8787/"
params:
  blogEngagement:
    serverURL: "http://127.0.0.1:8787"
    preview: true
```

```sh
hugo --environment development --config config.yml,/private/tmp/blog-engagement-preview.yml --destination /private/tmp/blog-engagement-preview
python3 scripts/preview_server.py --directory /private/tmp/blog-engagement-preview --port 8787
```

预览服务器的示例数字只保存在内存中，页面显示“界面预览 · 演示数据”。不要将预览配置或示例计数发布到正式页面。
