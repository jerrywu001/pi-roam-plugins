# 多插件开发指南

简体中文 | [English](development.md)

每个 `packages/<slug>` 都是独立插件包。新增插件不会要求重写或拆分现有插件。

## 本地准备

使用 Node ≥26.15.1。在根目录运行 `npm ci --ignore-scripts`。不要把 node_modules 链接到 Pi checkout，也不要提交本机发行版依赖、绝对文件路径、账户文件、截图、背景视频或浏览器导出数据。

```sh
npm run check
npm test
npm run pack:plugin -- conversation-nav
```

只检查会话工具箱时使用 `npm run check --workspace @wc57242263/pi-roam-conversation-toolkit` 和 `npm test --workspace @wc57242263/pi-roam-conversation-toolkit`。

检查包含清单身份与版本、宿主依赖规则、TypeScript、Biome 和 `pi-roam plugin check`。命名中的 dash 可能触发 Pi 关于 agent tool 下划线显示的提示，这不是改动已发布身份的理由。

## 新建插件

```sh
npm run plugin:new -- my-tool "My Tool" "A short description."
npm install --ignore-scripts
npm run format
npm run check
npm test
```

生成器只创建文件，不修改运行中的 Pi；新插件默认关闭。补充功能、英文/简体中文/德文文案、相应 tests 和 README 后再决定默认启用。公共 registry/component token 优先于 DOM 适配；确需 DOM 适配时记录标记与宿主回归范围。

所有插件先保持自包含。确有多个插件共享同一实现时再抽取共享代码；不要先建一个必须同步发布的巨大公共包。独立发布的插件不能引用 npm 包之外的 `../../shared` 文件，除非将共享代码作为实际依赖分发。

## 版本与存储

```sh
npm run version:plugin -- my-tool 0.2.0
npm install --package-lock-only --ignore-scripts
```

脚本同步 package.json 和 plugin.json；随后补写 CHANGELOG。仅维护插件自己的版本，不要求其它插件一起升级。

一旦有用户数据，存储变更必须遵循 Pi 的版本/迁移规则，并测试旧数据；不能仅改 TS 类型。浏览器数据也要做兼容解析和生命周期清理。新增版本号不等于完成迁移。

## 安全与隐私

- peer/dev 使用发布的 SDK；不要把宿主或 React/Elanor 放进 dependencies。
- 用户草稿、书签、背景等不进入 Git，也不作为公开测试样本。
- fixture 使用人工数据。发布包白名单只含源码、清单、文档、许可证和显式 assets。
- server facet 具备宿主权限，文档明确数据位置、网络请求和配置影响。
- page 的事件、observer、timer、Blob URL 必须清理，验证关闭面板、停用插件、Apply 后的行为。
- 不把 GitHub / npm token 写进源码或工作流，不要求用户把验证码和 token 发到聊天里。

## CI 与打包

CI 执行干净安装、check、test 和所有插件的打包安全检查。手动 Package 工作流只生成待审查的 tgz，不发布 npm。

发布前至少补做一次相应宿主版本的浏览器回归，尤其是 DOM 标记、原生菜单、快捷键、文件选择与 CSP；模型单元测试不能替代这些测试。
