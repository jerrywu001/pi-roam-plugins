# Conversation Navigator

为 Pi Roam 提供会话刻度导航、搜索、书签、输入框快捷键和本地桌面背景。插件身份：`wuchao.conversation-nav`。

## 安装状态

当前为 `0.1.0` 源码预览，**尚未发布 npm 包**。

源码仓库安装：

```sh
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@main
```

该 Git 来源安装整个插件集合。单独开发本插件时，克隆仓库、在仓库根目录执行 `npm ci --ignore-scripts`，再添加本插件目录的绝对路径作为 folder 来源。不要同时安装两份同名插件。

npm 发布后才可使用：

```sh
pi-roam plugin install npm:@jerrywu001/pi-roam-conversation-nav
```

完整说明：[安装与更新](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/installation.md)、[发布流程](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/releasing.md)。

## 功能

- 会话阅读区左侧的局部刻度导航；悬停预览，点击按真实消息 ID 定位；短暂蓝色底色提示，不增加定位描边。
- 当前会话的提问和文字回答搜索、中英文及代码词补全、Tab 补全、本地书签。
- 搜索历史仅在选择匹配结果后记录；帮助独立搜索、单项展开，并展示当前实际快捷键。
- 默认 Control+F / Alt+K 打开搜索；空输入框用 ↑ / ↓ 调用自己的历史提问。
- 默认 Control+S 暂存、Control+U 删除逻辑行、Control+W 删除前词、Control+Y 单次恢复。快捷键可在插件设置中修改；Windows 浏览器可能保留 Ctrl+W。
- 通过 Coding 侧栏“会话导航设置”，或账户菜单 → 会话导航进入全局设置，无需先打开会话。
- PC 图片 / MP4 背景、透明度、遮罩、毛玻璃及填充方式；非桌面端隐藏背景页签，不加载背景媒体。
- 视频背景与预览默认静音循环；隐藏页面暂停，预览关闭时停止。减少动态效果时不自动播放。
- 整页刷新必须二次确认，默认取消；用于获取更新后的媒体安全策略。
- 英文、简体中文、德文；跟随宿主明暗主题。

## 背景与隐私

图片支持 JPG / PNG / WebP / GIF，最大 12 MB；MP4 最大 100 MB，需浏览器支持编码，推荐短 H.264 MP4。默认：媒体 16%、遮罩 22%、卡片和输入框 22%、侧栏和顶栏 22%、毛玻璃 6px、壁纸模糊 0px、铺满。

上传文件保存在此浏览器的 IndexedDB，不作为聊天附件发送。成功上传以事务替换旧缓存并清理残留，仅保留本账号 PC 背景的当前文件；清除不删除电脑原始文件。背景设置和文件不自动跨设备同步。外链由浏览器直接请求提供方。

会话内容通过公开 API 在页面内索引，不发给外部搜索服务；不索引思考、工具输出和压缩摘要。书签、成功搜索词及部分草稿状态由浏览器保存。账号偏好通过 Pi 原生 Preferences 保存。

插件通过官方 `Http` 接口扩展 `img-src` / `media-src`，允许背景 Blob 和 HTTP(S) 媒体；不改变脚本、连接、worker 等策略。出现“旧媒体安全策略”警示时，点击刷新图标、确认整页刷新，再选择媒体。

## 兼容性和边界

- 已有 Pi Roam 1.10.0 本机运行验证；公开开发检查使用 SDK 1.11.0，peer 范围为 `^1.10.0`。
- 导航、位置、背景适配使用公开 API 加部分稳定 DOM 标记。宿主改变这些标记时可能需要适配，不能仅靠类型检查证明所有新版本 UI 兼容。
- 不提供语义搜索或跨设备背景同步；浏览器的编码支持、自动播放权限和存储配额仍然适用。
- 服务端插件是可信代码，安装前请审阅来源。

## 开发

在仓库根目录：

```sh
npm ci --ignore-scripts
npm run check --workspace @jerrywu001/pi-roam-conversation-nav
npm test --workspace @jerrywu001/pi-roam-conversation-nav
npm run pack:plugin -- conversation-nav
```

源码以 TypeScript / TSX / CSS 直接发布，不需要预构建 dist。使用 [MIT 许可](LICENSE)。
