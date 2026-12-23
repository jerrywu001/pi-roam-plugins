# 独立插件发布流程

公开 GitHub 仓库、生成源码包和发布 npm 是三件事。会话工具箱 `@wc57242263/pi-roam-conversation-toolkit@0.1.0` 已发布，GitHub Actions 仍不自动发布 npm。下面用于说明后续版本的发布步骤。

## 1. 发布前检查

- 确认目标插件、变更范围、版本和 changelog。
- npm name 与 Pi name 不同；首发前确认对 `@wc57242263` npm scope 有发布权限。若 npm 账号不同，先决定真实 scope，更新安装文档；不要修改已有 Pi 身份。
- MIT 许可证已获仓库所有者确认，根与子插件包均包含 LICENSE。
- SDK 与宿主版本支持有证据，必要的存储迁移有测试。
- 当前 1.10.0 宿主上的开发目录仍独立存在；发布不会自动切换这台 Pi 的来源。

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run pack:plugin -- conversation-nav
```

`pack:plugin` 检查清单与包版本、许可证和包文件列表，输出到忽略提交的 `artifacts/`。再检查：

```sh
tar -tzf artifacts/wc57242263-pi-roam-conversation-toolkit-0.1.0.tgz
```

不应包含 node_modules、测试目录、调试截图、背景文件、.env、.npmrc 或本机配置。源码无需构建 dist。GitHub Actions 的 Package 工作流只做这些检查并保存 artifact，不执行发布。

## 2. 版本提交

现有版本 `0.1.0` 可作为首次发布；后续变更再选择新版本：

```sh
npm run version:plugin -- conversation-nav 0.1.1
npm install --package-lock-only --ignore-scripts
npm run format
npm run check
npm test
# 更新插件 CHANGELOG 后提交
```

已发布的 npm 版本不可复用。tag 建议 `conversation-toolkit/v0.1.0`，每个插件独立递增。tag 指向整仓快照，不改变 Git 来源安装整套的事实。

## 3. 登录并发布 npm

这一步由有权限的人登录。**不要提交 npm token，不要把验证码发给助手。**

```sh
npm login
npm whoami
npm publish --workspace packages/conversation-nav --access public
```

使用需要 2FA 的账号时，按 npm 的浏览器/验证码提示完成。发布后验证：

```sh
npm view @wc57242263/pi-roam-conversation-toolkit version
```

只有查询到刚发布的版本，才把 README 的“未发布”状态改为真实发布状态。

## 4. GitHub release

版本检查完成并提交后，再创建对应 tag/release，例如首次发布：

```sh
git tag conversation-toolkit/v0.1.0
git push origin conversation-toolkit/v0.1.0
gh release create conversation-toolkit/v0.1.0 --title "Conversation Toolkit 0.1.0" --notes-file <prepared-release-notes.md>
```

尖括号是占位值。Release notes 应说明功能、兼容性、存储变动和已验证安装命令。可以附 tgz 供审查，但 Pi 官方已核实的来源格式是 Git/npm/folder，不要承诺直接安装 release tarball URL。

## 5. 用户安装与更新

优先在 Pi 的 Plugins → Add plugin 中填写 `npm:@wc57242263/pi-roam-conversation-toolkit`。只有终端已能识别 `pi-roam` 命令时，才使用下面的 CLI 等价命令：

```sh
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit@0.1.0
```

不固定版本则用 `npm:@wc57242263/pi-roam-conversation-toolkit`；以后检查并更新来源。参见 [安装文档](installation.md)。已有同名 folder/Git 来源时，先迁移，不能重复安装。

## 以后做自动发布

优先使用 npm Trusted Publishing / GitHub OIDC，而不是长期 npm token。需要包所有者在 npm 配置可信仓库、工作流及环境；完成首发与权限配置前，不接入“推 tag 就发布”的自动化。

已发布 tarball 不可覆盖。GitHub README 的后续修正不会自动改写 npm 已发布的 0.1.0 包内文档；随下一版本一并发布这些文档更新。
