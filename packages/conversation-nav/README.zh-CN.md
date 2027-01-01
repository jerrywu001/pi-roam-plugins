# Conversation Toolkit

简体中文 | [English](README.md)

会话工具箱是 Pi Roam 的原生插件。用刻度、搜索和书签找回原文；在输入框里复用提问、暂存草稿；在桌面设置图片或视频背景。

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/cover-mobile.webp">
    <img src="https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/cover.webp" alt="Pi Roam 会话工具箱：刻度导航、会话搜索、消息书签、暂存与快捷键、图片与视频背景" width="100%">
  </picture>
</p>

[安装](#安装) [设置](#设置入口) [导航](#刻度导航) [搜索与书签](#搜索与书签) [输入](#输入框) [快捷键](#快捷键速查) [背景](#桌面背景)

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

## 设置入口

**Coding → 展开左侧栏 → 在「搜索」下方点「会话工具箱设置」**。没有打开会话时也能用。

![Coding 侧栏中的会话工具箱设置](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/settings-entry.webp)

在会话里，把鼠标移到刻度上，点放大镜上方出现的齿轮。其他应用里，打开账户设置，在「你的偏好设置」中选「会话工具箱」。

- **常规**：调整刻度数量、开关历史提问、修改快捷键。
- **背景**：上传图片或 MP4、设置透明度和模糊。仅桌面端显示。

<details>
<summary>查看账户设置中的入口和两个页签</summary>

![个人设置侧栏选中会话工具箱，右侧显示常规和背景](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/settings-panel.webp)

</details>

## 刻度导航

在「常规 → 导航窗口 → 导航位置」中选择左侧或右侧（默认左侧）。更改会立即保存。

记得大概在哪一轮？把鼠标移到阅读区旁的刻度上，先看提问、时间和回复摘要，找到后点击跳转。键盘聚焦刻度也能预览。目标消息会亮起蓝色底色约 2 秒，长消息从开头显示。

![悬停左侧刻度，预览对应轮次](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/navigation.webp)

每条刻度对应一轮提问，较亮的一条是当前阅读位置。长会话只显示附近连续的轮次，随滚动更新，悬停时固定。「常规 → 导航窗口」默认最少 10、最多 40，可设为 3 至 120。刻度数量不影响搜索范围。

## 搜索与书签

只记得关键词？按 <kbd>Ctrl</kbd> + <kbd>F</kbd> 或点放大镜。比如输入 `背景 MP4`，只看同时包含这两个词的消息。输入代码名称的开头，按 <kbd>Tab</kbd> 补全最后一个词。用 <kbd>↑</kbd> / <kbd>↓</kbd> 选中结果，按 <kbd>Enter</kbd> 跳回原文。

**收藏回答**：在搜索结果或轮次预览中点书签图标。切到「书签」，可以只在收藏中搜索；再点图标即可取消收藏。

| 搜索「背景」 | 在书签中搜「背景」 |
| :---: | :---: |
| ![当前会话的八条关键词匹配](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/search.webp) | ![只看收藏的两条匹配](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/bookmarks.webp) |

<details>
<summary>搜索范围、补全和历史记录</summary>

- 只查当前主会话的提问和可见文字回复，不查工具输出、隐藏思考或压缩摘要。较早的消息分批索引，最多展示 80 条匹配。
- 补全词来自本段会话的中文、英文和代码标识符。索引和匹配在页面内完成，不调用外部搜索或模型。
- 点击结果或按 Enter 选中结果才记录搜索词。只输入、没命中或点联想词都不记录。「历史搜索词」按会话保留最近 40 个不同词，重复词移到最前。点击历史词只回填搜索框。
- 书签只记消息 ID，不备份正文。书签和搜索历史保存在当前浏览器中。

</details>

## 输入框

**图片引用**：会话内的图片缩略图显示在输入框和自己已发送的消息上方，原位置按出现顺序显示 `[Image #1]`、`[Image #2]`。每条消息单独编号。点草稿缩略图的 × 移除对应附件，点已发送的缩略图打开原生预览。上传中、读取失败和非图片附件保留原样。编号仅用于显示，不改写发送内容。

**写到一半，想先问个短问题？** 按 <kbd>Ctrl</kbd> + <kbd>S</kbd> 暂存长草稿，输入框会清空。发出临时问题后，原草稿自动回来。改变主意时，在空输入框再按一次就能取回。

发送失败不会丢掉暂存内容。若已开始写新草稿，点「恢复」会把暂存内容插在新草稿前面。已有暂存时不会直接覆盖。附件上传完成前，插件会阻止暂存或删除正在上传的附件。

**想改写上一条提问？** 空输入框按 <kbd>↑</kbd>，在首行或末行用方向键切换历史。按 <kbd>Esc</kbd> 或在最新一条后再按 <kbd>↓</kbd> 返回原草稿。编辑后退出历史浏览，不会自动发送，也不会重新附加旧文件。

## 快捷键速查

Mac 请按 **Control**，不是 Command。下表的 Alt 在 Mac 上是 Option。

| 在哪里 | 默认按键 | 作用 |
| --- | --- | --- |
| 会话 | `Ctrl + F` 或 `Alt + K` | 打开搜索；后者也能关闭面板 |
| 搜索框 | `Tab` | 用联想词补全最后一个词 |
| 搜索框 | `↑` / `↓` · `Enter` · `Esc` | 选择结果、跳转、关闭面板 |
| 输入框 | `↑` / `↓` · `Esc` | 调用或切换历史提问、退出历史 |
| 输入框 | `Ctrl + S` | 暂存，或在空输入框取回 |
| 输入框 | `Ctrl + U` | 删除当前逻辑行，自动折行不算新行 |
| 输入框 | `Ctrl + W` | 删除光标前一个词 |
| 输入框 | `Ctrl + Y` | 在光标处恢复最近一次快捷键删除的内容，仅一次 |

两种删除操作都优先删除选中的内容。恢复不使用系统剪贴板，再次删除后才能再次恢复。

**注意：部分浏览器会用 Ctrl + W 关闭标签页。** 建议先改键。在「常规 → 输入框快捷键」点「修改」，按下新组合，再点「保存」。搜索主键、暂存、删除行、删除前词和恢复可以修改。重复绑定会提示冲突，按 Esc 可取消录入。

<details>
<summary>查看快捷键设置和恢复默认值</summary>

![可修改的五项快捷键](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/shortcuts.webp)

</details>

## 桌面背景

打开 **会话工具箱设置 → 背景 → 上传图片 / MP4**。也可以在「媒体链接」选图片或 MP4，粘贴直链并点「应用链接」。HTTPS 页面请用 HTTPS 直链。手机不显示背景页签，也不加载背景媒体。

| 媒体 | 本地上传上限 | 提示 |
| --- | --- | --- |
| JPG、PNG、WebP、GIF | 12 MB | 不支持上传 SVG |
| MP4 | 100 MB | 推荐较短的 H.264 视频，默认静音循环 |

| 图片预览 | 视频播放设置 |
| :---: | :---: |
| ![图片上传及直链入口](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/background-image.webp) | ![视频背景开关和开始播放按钮](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/background-video.webp) |

背景太抢眼时，先降低媒体不透明度。文字还是看不清，可以再提高遮罩或卡片不透明度。效果实时预览，自动保存在当前浏览器。

<details>
<summary>效果默认值、停用、替换与清除</summary>

| 设置 | 默认值 |
| --- | --- |
| 媒体不透明度 | 16% |
| 遮罩 | 22% |
| 卡片与输入框不透明度 | 22% |
| 侧栏、顶栏与会话标签不透明度 | 22% |
| 毛玻璃 / 壁纸模糊 | 6 px / 0 px |
| 填充方式 | 铺满，可切换为「完整」 |

![背景各项效果的独立滑块](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/background-effects.webp)

「恢复默认效果」保留媒体。停用只关闭显示；成功替换上传文件后只留当前一份缓存。清除背景会移除当前账号在此浏览器中的桌面背景缓存，不会删除电脑上的原始文件。

</details>

<details>
<summary>视频没播放，或提示「旧媒体安全策略」？</summary>

「视频已载入」表示保存成功。先开启「播放视频背景」，再点「开始播放」。浏览器需要支持该编码。页面隐藏时会暂停，系统开启减少动态效果时不自动播放；离开背景页签或关闭设置会停止预览。

若出现橘色的旧策略提示，先保存草稿，再点会话右上角刷新图标，确认整页刷新，之后重新选择媒体。仅应用插件更改不会更新当前页面的媒体安全策略。

</details>

## 数据与兼容性

常规偏好跟随 Pi 账号。书签、搜索词、暂存草稿和背景留在浏览器中，不自动跨设备同步。上传的背景保存在 IndexedDB，不作为聊天附件发送；使用外链时，浏览器会直接请求媒体提供方。

支持简体中文、英文和德文，跟随 Pi 明暗主题。开发使用 Pi Roam SDK 1.11.0，兼容范围 `^1.10.0`。部分功能依赖宿主界面标记。截图来自隔离环境中的演示会话。

[安装与排错](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/installation.zh-CN.md) · [开发指南](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/development.zh-CN.md) · [发布流程](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/releasing.zh-CN.md) · [MIT 许可](https://github.com/jerrywu001/pi-roam-plugins/blob/main/LICENSE)
