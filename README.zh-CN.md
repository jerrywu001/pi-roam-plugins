# Pi Roam Plugins

简体中文 | [English](README.md)

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/cover-mobile.webp">
    <img src="packages/conversation-nav/assets/cover.webp" alt="Pi Roam 会话工具箱：刻度导航、会话搜索、消息书签、暂存与快捷键、图片与视频背景" width="100%">
  </picture>
</p>

用**会话工具箱**找回长对话里的关键回答。写到一半想插问一句？按 <kbd>Ctrl + S</kbd> 暂存，发完接着写。

[安装](#安装)　[设置入口](#设置入口)　[图文指南](packages/conversation-nav/README.zh-CN.md)　[快捷键](packages/conversation-nav/README.zh-CN.md#快捷键速查)　[图片视频背景用法](packages/conversation-nav/README.zh-CN.md#桌面背景)　[排错](docs/installation.zh-CN.md)

## 安装

**软件内安装 · Git**　打开 Pi Roam 的「插件 → 添加插件」，把下面一行粘贴到「来源」，点「查找」。确认是 `Conversation Toolkit`，核对权限后安装。

```text
git:github.com/jerrywu001/pi-roam-plugins@main
```

**官方命令行 · Git**　如果终端能运行 `pi-roam --version`，也可以用下面的 Git 命令。两种操作选一种即可。

```sh
pi-roam plugin install git:https://github.com/jerrywu001/pi-roam-plugins@main
```

<details>
<summary>npm 单插件安装 · 软件来源和官方命令（需 Pi 服务端支持 npm）</summary>

Git 会安装仓库中的插件集合；npm 只安装[会话工具箱](https://www.npmjs.com/package/@wc57242263/pi-roam-conversation-toolkit)。使用 npm 的前提是**运行 Pi 的服务端能调用 npm**。

软件的「来源」框填：

```text
npm:@wc57242263/pi-roam-conversation-toolkit
```

或者在终端执行：

```sh
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit
```

若提示 `npm isn't available to this Pi`，请用 Git。即使终端能运行 npm，桌面版 Pi 也可能无法使用它。

</details>

已装 Git 版？直接在「插件」页更新，不必卸载或再装 npm 版。[命令行实测与常见报错](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/installation.zh-CN.md#官方命令行)

<a id="先找到设置入口"></a>

## 设置入口

**Coding 左侧栏 →「搜索」下方的「会话工具箱设置」**。无需先打开会话。

![Coding 侧栏中的会话工具箱设置](packages/conversation-nav/assets/screenshots/settings-entry.webp)

「常规」里可以改快捷键、开关历史提问和调整刻度数量。「背景」仅在桌面显示，支持图片和静音循环的 MP4。[查看其他入口和设置截图](packages/conversation-nav/README.zh-CN.md#设置入口)

## 先试这几个操作

| 想做什么 | 怎么操作 |
| --- | --- |
| [回到之前的一轮](packages/conversation-nav/README.zh-CN.md#刻度导航) | 悬停刻度看摘要，点击跳回原文。 |
| [搜关键词或代码名](packages/conversation-nav/README.zh-CN.md#搜索与书签) | 按 <kbd>Ctrl</kbd> + <kbd>F</kbd>，输入关键词，按 <kbd>Enter</kbd> 定位。 |
| [收藏重要回复](packages/conversation-nav/README.zh-CN.md#搜索与书签) | 点预览或搜索结果旁的书签图标，之后可以只搜收藏的消息。 |
| [复用提问或暂存草稿](packages/conversation-nav/README.zh-CN.md#输入框) | 空输入框按 <kbd>↑</kbd> 找上一条提问，写到一半按 <kbd>Ctrl</kbd> + <kbd>S</kbd> 暂存。 |
| [换图片或视频背景](packages/conversation-nav/README.zh-CN.md#桌面背景) | 在「背景」中上传图片或 MP4，拖动滑块预览效果。 |

Mac 上的 Ctrl 指 **Control**，不是 Command。完整操作见 [图文指南与快捷键表](packages/conversation-nav/README.zh-CN.md)。

[开发指南](docs/development.zh-CN.md) · [发布流程](docs/releasing.zh-CN.md) · [插件规范](docs/pi-roam-conventions.zh-CN.md) · [MIT 许可](LICENSE)
