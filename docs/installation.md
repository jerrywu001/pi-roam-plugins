# 安装、更新与来源迁移

**推荐在 Pi Roam 软件内安装，无需终端，也无需配置 `pi-roam` 命令。** 插件服务端具备宿主权限，不是沙箱，安装前请检查来源与权限提示。

## 安装：复制来源到软件内

1. 启动 Pi Roam，打开 **Plugins（插件）** 页面。
2. 点击 **Add plugin（添加插件）**。
3. 从以下两种来源中选一种，完整复制到来源输入框。
4. 检查预览中的插件名称、版本和权限，确认安装。

### npm：只安装会话工具箱（推荐）

已发布 0.1.0：[npm 包](https://www.npmjs.com/package/@wc57242263/pi-roam-conversation-toolkit)。填写：

```text
npm:@wc57242263/pi-roam-conversation-toolkit
```

需要固定 0.1.0 时，改用 `npm:@wc57242263/pi-roam-conversation-toolkit@0.1.0`。无需复制 node_modules 或编译源码。普通 `npm install` 不会把包注册成 Pi 插件。

### Git：安装最新源码集合

```text
git:github.com/jerrywu001/pi-roam-plugins@main
```

Git 来源按根 `chord.plugins` 发现所有插件，可分别开关；不要把插件的 Git tag 误认为子目录安装语法。固定版本可填完整的 40 位 commit 或已有 tag；不要把 GitHub ZIP / tarball 下载地址当成 Git 来源。

## 更新

在 Plugins 页面检查更新并更新相应来源；检查更新不等于立即更新。

- Git main、npm latest 和版本范围可以跟随更新。
- 固定完整 commit、tag 或精确 npm 版本的来源不会自动切到新版。
- **Apply** 加载待应用代码；**整页刷新**重新获取 HTML 和媒体 CSP，二者不是同一操作。

## 已安装过 Git、npm 或本地开发版时如何切换

同一个内部插件身份不能重复安装。切换 Git → npm、npm → Git 或 folder → npm 时：

1. 记录旧来源，保留旧开发目录；有重要数据时先备份 Pi。
2. 在 Plugins 页面移除旧的**来源记录**，不要清除 Pi 数据库或浏览器站点数据。
3. 添加新来源，确认预览为 Conversation Toolkit，再安装。
4. 检查设置、书签和背景。内部身份及站点未变时可继续读取原存储，不同浏览器或域名不共享本地 IndexedDB。
5. 若不兼容，移除新来源后重新添加旧来源。

Git 仓库来源将来可能包含多个插件，移除整个来源会同时移除该来源中的其他插件，切换前请检查。

## 可选：终端 CLI

**仅当终端已能运行 `pi-roam` 时使用。** 桌面应用可以正常运行，但终端未必有同名命令。遇到如下提示：

```text
zsh: command not found: pi-roam
```

请直接使用本文开头的软件内安装步骤。这不是插件安装失败，也不需要为了插件额外安装另一份 Pi Roam。

```sh
# 二选一，不要重复安装
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@main

# 查看来源、检查并更新相应来源
pi-roam plugin sources
pi-roam plugin check-updates
pi-roam plugin update npm:@wc57242263/pi-roam-conversation-toolkit
```

## 开发：添加本地文件夹

开发者准备 Node.js ≥26.15.1 后执行：

```sh
git clone https://github.com/jerrywu001/pi-roam-plugins.git
cd pi-roam-plugins
npm ci --ignore-scripts
```

然后在 Plugins → Add plugin 中填写仓库下 `packages/conversation-nav` 的绝对路径；开发整套时填写仓库根目录路径。folder 来源依赖由开发者安装，修改后使用 Apply。更新 package.json 后先重新安装依赖；若 Pi 提示重启，按提示操作。
