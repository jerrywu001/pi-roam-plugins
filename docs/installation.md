# 安装、更新与排错

桌面版建议在 Pi Roam 内添加 Git 来源。已经安装的用户可以直接在「插件」页更新，不需要换成 npm 版。

## 在软件里安装

打开 **插件（Plugins）→ 添加插件（Add plugin）**，把一种来源粘贴进「来源」框，点 **查找**。预览中应有 `Conversation Toolkit`。插件服务端代码拥有宿主权限，请核对来源与权限后再确认安装。

### Git：安装仓库里的插件集合

```text
git:github.com/jerrywu001/pi-roam-plugins@main
```

Pi 需要能使用 Git 并访问 GitHub。它会发现仓库里的全部插件，可分别开关。`main` 跟随分支更新；要固定快照，可将 `main` 换成已验证的完整 40 位提交号或现有标签。标签指向整个仓库，不只安装某个子目录。

### npm：只安装会话工具箱

仅适用于**运行 Pi 的服务端能使用 npm** 的环境。包已在 [npm](https://www.npmjs.com/package/@wc57242263/pi-roam-conversation-toolkit) 发布。

```text
npm:@wc57242263/pi-roam-conversation-toolkit
```

要固定版本，可填 `npm:@wc57242263/pi-roam-conversation-toolkit@0.1.0`。普通 `npm install` 不会把包注册成 Pi 插件。

## 常见错误

| 在哪里看到 | 提示 | 怎么处理 |
| --- | --- | --- |
| Pi 的「添加插件」窗口 | `npm isn't available to this Pi` | 换成上面的 Git 来源，重新点「查找」。已有 Git 版就继续使用。 |
| 终端 | `zsh: command not found: pi-roam` | 终端找不到 Pi CLI。直接在软件里添加 Git 来源，不要把整条终端命令粘进「来源」。 |
| 添加新来源时 | 插件同名或身份冲突 | 先确认是否已经安装；只想升级时，直接更新已有来源。 |

在已核对的 Pi Roam 1.10.0 桌面环境中，服务端启动时从运行自己的 Node 安装目录查找 `npm-cli.js`。找不到就会在查询 npm 注册表之前拒绝该来源。即使另一个终端能运行 `npm`，重新登录、切换镜像、给包名加版本号也解决不了这个错误。不需要改动 Pi 的运行目录。

## 更新或切换来源

在「插件」页检查更新，再更新对应来源。固定提交、标签或精确 npm 版本的来源不会自动切到其他版本。应用插件更改（Apply）与刷新浏览器页面不同；只有页面提示媒体安全策略过旧时，才需要保存草稿后整页刷新。

**切换前不要先卸载正常运行的插件。** 先记录旧来源，保留开发目录，确认新来源可用。Git 来源将来可能包含多个插件，移除它会影响整个集合。只为更新版本，无需切换。

确实需要切换并已确认新来源可用时，移除旧来源记录，再添加新来源。不要删除 Pi 数据库或清除浏览器站点数据。安装后检查设置、书签和背景；如果失败，重新添加原来的来源。不同浏览器和域名不共享这些本地数据。

## 可选：命令行

仅在终端已能运行 `pi-roam` 时使用。CLI 也会请求运行中的 Pi 安装，不能绕过服务端对 npm 的要求。

```sh
# Git 安装
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@main

# 查看已安装来源并检查更新
pi-roam plugin sources
pi-roam plugin check-updates
```

如需更新一个来源，用 `pi-roam plugin update` 加上 `sources` 列出的来源标识。只安装 npm 版且服务端支持 npm 时，可用 `pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit` 代替 Git 安装。

## 本地开发目录

开发者准备 Node.js ≥26.15.1 后执行：

```sh
git clone https://github.com/jerrywu001/pi-roam-plugins.git
cd pi-roam-plugins
npm ci --ignore-scripts
```

在「添加插件」中填写 `packages/conversation-nav` 的绝对路径；开发整套时填写仓库根目录路径。文件夹来源的依赖由开发者安装。修改代码后使用 Apply，修改依赖后先重新安装依赖。
