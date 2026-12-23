# Pi Roam 插件规范与仓库决策

简体中文 | [English](pi-roam-conventions.md)

本页记录本仓库的结构与分发依据。调研日期：2026-12-23；对照已安装 1.10.0 文档、官方 GitHub main 文档和 npm 1.11.0。main 会继续变化，不能把未来规划视为已经实现。

## 官方依据

- [Writing plugins](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/writing-plugins.md)：创建、依赖、检查、源码发布和安装。
- [Plugins and kinds](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/plugins.md)：manifest、布局 A–F、contracts、宿主包。
- [Target API](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/target-api.md)：Plugin sources、更新与权限；这是目标规范，具体行为还要核对当前实现。
- [UI extension points](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/ui-extension-points.md)：侧栏、标题栏、composer 等扩展。

## 多插件使用官方布局 E

根 `workspaces: ["packages/*"]` 管理 npm 工作区，`chord.plugins: ["packages/*"]` 让 Pi 从仓库发现插件。每个子目录包含完整插件：

```text
packages/<slug>/
  package.json         # npm 包身份、peer、开发依赖、发布文件白名单
  plugin.json          # Pi 插件身份、版本、标题、描述
  plugin.ts            # 同一插件名称的 maker
  web.tsx / server.ts / worker.ts  # 按需要提供，不必三个都存在
  contract*.ts         # 只有确实需要公开 API 时才增加
  test/
  README.md / CHANGELOG.md / LICENSE
```

本仓库没有根级 `plugin.json`，避免被当成另一个插件。根 npm 包保持 private。

## 名称不要混淆

| 项目 | 当前值 | 是否独立 |
| --- | --- | --- |
| 展示名称 | `会话工具箱 / Conversation Toolkit` | 可调整，不改存储身份 |
| GitHub 仓库 | `jerrywu001/pi-roam-plugins` | 多插件共享 |
| 工作区目录 | `packages/conversation-nav` | 每插件独立 |
| Pi 插件身份 | `wuchao.conversation-nav` | 发布后保持稳定 |
| npm 包 | `@wc57242263/pi-roam-conversation-toolkit` | 每插件独立；首发前核对 npm scope 权限 |

修改仓库名或 npm 包名，不要求修改 Pi 身份。`pi.`、`earendil.` 是保留命名空间。manifest 和 package 的版本必须一致；源码清单及 README 放在插件目录内。

## 依赖与源码发布

- ESM：`type: module`。
- Pi SDK 是 peer + devDependency，不是普通 dependency；React、React DOM、Elanor 等宿主包也不随插件复制打包。
- 对 Pi 的导入使用 `/v1*` 公共入口，不导入 checkout 的内部路径。
- 发布 TS / TSX / CSS 源码，无需构建 dist；`exports` 只暴露确实有的 contract，不暴露 own 文件。当前 UI 插件不声明对外 contract exports。
- tsconfig / Biome 继承 SDK 配置；SDK 开发依赖固定版本，锁文件纳入 Git。
- 包元数据使用 `pi-roam-plugin` keyword，仓库添加同名 topic；MIT 许可随每个插件包分发。

## SDK 版本的实际结果

1.10.0 是本机运行版本，但 npm 查询该精确版本返回不存在。npm 已提供 1.11.0。因此公开仓库使用 1.11.0 开发依赖，并保留经过本机运行的 `^1.10.0` peer 范围。

本仓库执行干净 npm 安装、类型检查和模型测试，不能把它等同于所有宿主版本的浏览器回归。涉及 DOM 标记的代码，更新 SDK 后仍需在相应 Pi 版本验证页面。历史上复制发行版依赖的本机临时办法没有进入此仓库。

## 分发决策

- GitHub：现在公开代码、规范、开发与发布流程。
- Git 来源：安装整个集合，桌面用户优先选择；`main` 可更新但可能变化，稳定使用固定 commit/tag。
- npm：每插件一个包，要求 Pi 服务端能调用 npm。终端可用的 npm 不一定能被桌面版 Pi 识别。
- 各插件独立 semver，Git tag 使用 `<slug>/v<version>`；这只是版本标签，不会让 Git 来源自动只选择该子插件。
- 不声称存在未经核实的“官方市场审核上架”流程。已核实的安装入口是 Plugins → Add plugin 和 `pi-roam plugin install`。
