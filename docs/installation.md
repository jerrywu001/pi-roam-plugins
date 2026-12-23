# 安装、更新与本机来源迁移

Pi Roam 接受 folder、Git 和 npm 来源。插件服务端不是沙箱，安装前检查来源与权限。

## 现在：从 Git 安装整个集合

先启动 Pi Roam：

```sh
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@main
```

或者 Plugins → Add plugin → 输入同一字符串 → 检查预览 → Install。

Git 来源按根 `chord.plugins` 发现所有插件。后续增加插件后，仍可分别开关，但不要把 Git 仓库的插件 tag 误认为子目录安装语法。生产使用可固定完整 commit 或已经存在的 tag：

```sh
# 用真实、已验证的 40 位 commit 替换占位值
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@<full-commit>
```

占位命令不可直接执行。不要把 GitHub ZIP / tarball 下载 URL 当成 Pi 的 Git 来源。

## 开发：单独添加一个插件目录

```sh
git clone https://github.com/jerrywu001/pi-roam-plugins.git
cd pi-roam-plugins
npm ci --ignore-scripts
pi-roam plugin install "$PWD/packages/conversation-nav"
```

要开发整套，改为添加仓库根目录。folder 来源依赖由开发者安装；修改后使用 Apply。更新 package.json 后先重新安装依赖；如果 Pi 提示宿主/原生依赖需要重启，按提示操作。

## 未来：npm 单插件安装

**当前 npm 包未发布，下列命令在首发成功后才可使用：**

```sh
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit
# 固定版本：仅在该版本真实发布后使用
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit@0.1.0
```

无需自己复制 node_modules 或编译插件，Pi 会管理来源的依赖和构建。普通 npm 安装不会把包注册成 Pi 插件，使用 Pi 的 install 命令。

## 更新和固定版本

```sh
pi-roam plugin check-updates
pi-roam plugin sources
pi-roam plugin update git:github.com/jerrywu001/pi-roam-plugins@main
```

npm 发布后，可对相应 npm 来源执行 update。也可在 Plugins 页面检查和更新。

- main / npm latest / 版本范围可以跟随更新；通常检查不等于立即更新。
- 固定完整 commit、tag 或精确 npm 版本的来源不会自动变到新版。
- **Apply** 加载本地待应用代码；**整页刷新**重新获取 HTML 和媒体 CSP；二者不是同一操作。
- 若改动涉及媒体策略，需要整页刷新；是否重启 Pi 以宿主提示为准。

## 已安装本机开发目录时如何迁移

如果已经安装 `wuchao.conversation-nav`，不要直接再安装 Git/npm 版。Pi 会拒绝或报告同名来源冲突。

1. 保留旧开发目录，记录当前来源、版本与设置；有重要数据时先备份 Pi。
2. 在 Plugins 页面移除旧的 **folder 来源记录**，不要删除 Pi 的数据库或浏览器站点数据。
3. 添加新的 Git 或 npm 来源，确认仍是 `wuchao.conversation-nav`。
4. 检查设置、书签和背景。身份及站点未变时可继续读取原存储，但不同浏览器/域名不共享本地 IndexedDB。
5. 若不兼容，移除新来源后重新添加旧目录。不要让两份同名插件同时存在。

本仓库整理过程没有修改正在运行的旧目录来源，也没有自动替你迁移。
