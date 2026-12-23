# Pi Roam Plugins

Wuchao 的 Pi Roam 插件仓库。采用 npm workspaces 管理多个独立插件：代码集中维护，插件身份、版本和 npm 包独立。

> 当前已提供源码，**尚未发布 npm 包**。当前插件的 Pi Roam 身份是 `wuchao.conversation-nav`，不要因为仓库或 npm 名称变化而修改这个身份。

## 插件

| 插件 | 功能 | 状态 |
| --- | --- | --- |
| [Conversation Navigator](packages/conversation-nav/) | 会话导航、搜索、书签、输入框快捷键、桌面图片 / MP4 背景 | 0.1.0 源码预览；npm 未发布 |

## 安装

先安装并启动 Pi Roam，然后在终端执行：

```sh
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@main
```

也可以在 Pi 的 **Plugins → Add plugin** 中填入同一来源。安装前检查权限提示：插件服务端代码是可信代码，具有宿主机器权限，不是沙箱。

- Git 来源会发现仓库内的**全部插件**，不是只安装一个子目录。可在 Plugins 页面按插件开关。
- `main` 是开发中的可更新来源，稳定使用应固定到已验证的完整 commit 或未来的发布 tag。
- **已有同名插件的开发目录来源时，不要重复安装。** 先按 [安装与迁移](docs/installation.md) 切换来源，保留旧目录以便回退。
- 后续单插件 npm 安装方式、更新和固定版本见 [安装文档](docs/installation.md)。npm 尚未发布时不要使用 npm 安装命令。

## 开发

需要 **Node.js ≥26.15.1**。公开开发依赖固定使用可从 npm 获取的 Pi Roam SDK `1.11.0`，不复制或链接本机运行环境的 `node_modules`。

```sh
git clone https://github.com/jerrywu001/pi-roam-plugins.git
cd pi-roam-plugins
npm ci --ignore-scripts
npm run check
npm test
npm run pack:plugin -- conversation-nav
```

新增插件：

```sh
npm run plugin:new -- my-plugin "My Plugin" "What this plugin does."
npm install --ignore-scripts
npm run format
npm run check
npm test
```

生成器不会自动安装到正在运行的 Pi，新插件默认关闭。开发约定见 [开发指南](docs/development.md)。

## 仓库结构

```text
packages/
  conversation-nav/    # 一个完整、可独立打包的 Pi Roam 插件
  <future-plugin>/     # 后续插件，同样独立维护清单和版本
scripts/               # 清单检查、新插件生成、版本同步、打包检查
docs/                  # 规范调研、开发、发布、安装与迁移
.github/workflows/     # 检查和手动构建包；不自动发布 npm
```

根 `package.json` 的 `workspaces` 和 `chord.plugins` 均指向 `packages/*`。根包是私有的，只发布子插件包。

## 发布

参见 [发布指南](docs/releasing.md)。各插件独立发布；仓库公开不等于 npm 已发布。现阶段 CI 只验证和生成源码包，不持有 npm token，不执行自动发布。

## 兼容性

现有插件曾在 Pi Roam `1.10.0` 本机运行；本仓库使用 npm SDK `1.11.0` 干净安装并执行类型、格式、插件检查及单元测试。`1.10.0` SDK 目前无法从 npm 获取，因此没有将它写成不可安装的开发依赖。UI 使用宿主 DOM 标记的部分，升级 Pi 后仍需浏览器回归检查。

调研依据和限制见 [Pi Roam 规范与仓库决策](docs/pi-roam-conventions.md)。

## 许可

[MIT](LICENSE)。插件内包含同一许可证，打包时一起提供。
