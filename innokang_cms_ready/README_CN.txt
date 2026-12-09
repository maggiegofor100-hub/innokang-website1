INNOKANG 完整可视化管理后台 — 部署说明（先阅读）

本包包含：
- public/index.html：保留现有网站页面，已移除 OEM/ODM 导航，并保留 WhatsApp/电话；新增动态产品目录，读取后台产品。
- public/admin.html：中文管理后台，支持管理员登录、产品新增/编辑/删除、产品排序、分类新增/编辑/排序/删除、联系电话/WhatsApp/邮箱设置。
- src/worker.js：API、登录会话、图片上传与读取。
- migrations/0001_initial.sql：D1 数据表和六个默认分类。

免费额度说明：Cloudflare D1、R2 和 Workers 有免费额度，但不是无限量。超出额度可能收费或请求失败。请在 Cloudflare 账单/使用量页面留意使用情况。不要升级付费套餐，除非你明确同意。

重要安全提示：
1. 管理员用户名默认 admin。
2. 必须在 Cloudflare Worker Secrets 中设置 ADMIN_PASSWORD（自己设置，不要发给 ChatGPT）和 SESSION_SECRET（建议随机 32 字节以上）。
3. 不要将 R2 bucket 设为 Public；Worker 通过私有 binding 读取图片。
4. 本包尚未在你的 Cloudflare 账户上部署或连接数据库；也未对真实线上环境做端到端测试。

部署架构说明：
当前线上项目 lucky-wood-3625 是现有 Worker。此包的 wrangler.toml 使用独立名称 innokang-cms，初次部署应先用 workers.dev 地址测试，切勿直接覆盖原 Worker 或修改 www.innokang.com DNS。确认功能正常后，再安排把 Worker/API/静态资源安全合并到现有线上 Worker，保留原域名。不要把本包作为独立项目直接绑定生产域名，否则会影响当前网站。

需要配置：
- D1 database: innokang-products（创建后将 database_id 填入 wrangler.toml）
- R2 bucket: innokang-product-images（私有）
- D1 binding: DB
- R2 binding: IMAGES
- Assets binding: ASSETS
- Secrets: ADMIN_PASSWORD, SESSION_SECRET
- Variable: ADMIN_USERNAME=admin

CLI 部署命令（由熟悉命令行的人执行）：
1) npm install
2) npx wrangler d1 migrations apply innokang-products --remote
3) npx wrangler secret put ADMIN_PASSWORD
4) npx wrangler secret put SESSION_SECRET
5) npx wrangler deploy

验证：先访问测试 Worker 的 /admin，登录后新增产品；再检查首页的 Product Catalogue 是否显示新产品。

当前范围：本版本支持后台 CRUD 与前台动态产品目录。原有静态分类介绍仍保留；分类管理会更新动态目录的分类分组，不会自动重写首页原有六张静态分类介绍卡片。联系方式动态同步支持现有联系电话、WhatsApp、邮箱链接。
