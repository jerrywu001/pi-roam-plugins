# Pi Roam Plugins

Pi Roam 原生插件集合，采用 npm workspaces 集中维护，每个插件有独立版本和 npm 包。当前提供 **会话工具箱 · Conversation Toolkit**：导航、搜索、书签、输入框增强及图片 / 视频背景。

## 安装：npm / Git 两种方式

**推荐在 Pi Roam 软件内操作，不需要打开终端，也不要求系统有 `pi-roam` 命令。**

1. 启动 Pi Roam，打开 **Plugins（插件）** 页面。
2. 点击 **Add plugin（添加插件）**。
3. 选择下面一种来源，把完整字符串粘贴到来源输入框，检查预览后确认安装。

### 方法一：npm 单插件安装（推荐，已发布）

填入：

```text
npm:@wc57242263/pi-roam-conversation-toolkit
```

已发布版本 **0.1.0**：[查看 npm 包](https://www.npmjs.com/package/@wc57242263/pi-roam-conversation-toolkit)。此方式只安装会话工具箱，不安装整个集合。

### 方法二：Git 安装最新源码

填入：

```text
git:github.com/jerrywu001/pi-roam-plugins@main
```

Git 来源会发现仓库中的整个插件集合，适合体验最新代码；可在 Plugins 页面分别开关插件。`main` 会继续更新，稳定使用可固定到经过验证的完整 commit 或已存在的 tag。

> **已有本地、Git 或旧 npm 来源时，先移除旧来源，再添加新来源，不要重复安装同一个插件。** 保留旧源码目录，不要清除 Pi 数据库或浏览器站点数据。更名保留内部身份和存储键，不主动迁移或清空设置、书签与背景。

<details>
<summary>可选：已经配置 Pi Roam CLI 的终端用户</summary>

只有终端已经能识别 `pi-roam` 命令时，才使用下面的等价命令：

```sh
# npm：只安装会话工具箱
pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit

# 或 Git：安装仓库中的插件集合
pi-roam plugin install git:github.com/jerrywu001/pi-roam-plugins@main
```

如果出现 `zsh: command not found: pi-roam`，只是终端没有找到 CLI，不表示插件损坏。请直接使用上面的软件内添加来源步骤，无需为了安装插件额外安装另一份 Pi Roam。

</details>

精确版本固定、检查更新与来源迁移见 [安装文档](https://github.com/jerrywu001/pi-roam-plugins/blob/main/docs/installation.md)。插件服务端是可信代码，具备宿主机器权限，不是沙箱；安装前请检查来源与权限提示。

## 先找到设置入口

**推荐：打开 Coding 应用 → 展开左侧栏 → 在「搜索」下面点击「会话工具箱设置」。** 不需要先打开会话。

还可以从这两个位置进入：

- **会话内**：阅读区左侧刻度导航的底部齿轮图标，打开工具箱设置。
- **账户设置**：打开右上角账户菜单，进入个人设置后，在设置侧栏选择「会话工具箱」。

设置分为两页：

| 页签 | 可以设置什么 |
| --- | --- |
| **常规** | 开关 ↑ / ↓ 历史提问、调整导航节点数、逐项修改搜索和输入框快捷键 |
| **背景** | 上传图片 / MP4、填写媒体直链、开关视频播放、调整透明度 / 遮罩 / 模糊和填充方式 |

「背景」仅 PC 桌面端显示。手机或其它非桌面设备只看到常规设置，是预期行为，不是安装失败。

![Coding 侧栏：搜索下面的会话工具箱设置](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/settings-entry.webp)

![账户设置内的会话工具箱入口及常规、背景页签](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/settings-panel.webp)

## 会话工具箱使用说明

会话工具箱（Conversation Toolkit）把长会话阅读、查找、收藏、输入增强和桌面背景集中到一个插件中。界面支持简体中文、英文和德文，跟随 Pi 的明暗主题。

以下为真实 Pi Roam 界面截图，来自隔离的本地演示环境，使用人工会话和示例媒体，不包含真实用户会话或私人背景。

### 1. 刻度导航：快速回到某一轮

会话阅读区左侧是一条轻量刻度导航，每条刻度对应一轮用户提问，较亮的刻度表示当前阅读位置。

1. **悬停或聚焦刻度**：预览该轮提问、时间和文字回复摘要。
2. **点击刻度**：跳到对应消息。较早、尚未加载的消息会先加载，再定位。
3. **确认位置**：目标消息显示约 2 秒蓝色底色提示，之后自动消失，不添加定位描边。

长会话显示阅读位置附近的连续轮次，不把所有轮次抽样挤进一条轨道。窗口随滚动更新，悬停时保持稳定，避免目标在鼠标下换位。

在「工具箱设置 → 常规」调整最少、最多节点数：默认 **10 / 40**，允许 **3–120**，最大值不能小于最小值。窗口大小只影响刻度数量，**不缩小搜索范围**。

![刻度导航与悬停预览](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/navigation.webp)

### 2. 搜索：中文、英文与代码词都能查

点击刻度上方的搜索图标，或按 **Control+F / Ctrl+F**、**Option+K / Alt+K**，在会话阅读区中间打开搜索。

- 搜索当前主会话的用户提问和 Pi 的可见文字回复；不包含工具输出、隐藏思考、压缩摘要，也不是所有会话的全局搜索。
- 多个词用空格分隔，按 **同时匹配** 查找。例如 `背景 MP4` 比只搜 `背景` 更具体。
- **↑ / ↓** 选择结果，**Enter** 定位到原消息，也可以直接点击结果。
- **Tab** 补全最后一个词。联想词来自当前会话中的中英文词语、代码标识符，不调用外部搜索或模型。
- 较早消息分批建立索引；看到索引提示时，可稍等结果补齐。最多展示前 80 条匹配。
- **Esc** 关闭面板，回到阅读。

「历史搜索词」是独立页面：只有点击或按 Enter 选择命中结果后才记录。仅输入、无结果、选择联想词都不会记录。每段会话保留最近 40 个不同词，重复使用的词移到前面；点击历史词只回填搜索框，不直接跳转。

![关键词搜索、匹配结果和定位提示](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/search.webp)

### 3. 书签：收藏重要消息，再按关键词筛选

1. 在刻度预览或搜索结果中，点击消息旁的书签图标。
2. 在搜索面板点「书签」，只查看已收藏的消息。
3. 继续输入关键词，筛选书签；点击结果回到原文。
4. 再点已选中的书签图标，取消收藏。

书签只保存消息 ID，不复制正文；按浏览器和会话保存，不自动跨设备同步。书签用于标记，不会把原消息永久备份。

![书签页中筛选已收藏的图片与视频背景消息](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/bookmarks.webp)

### 4. 输入框增强：历史提问、暂存与安全恢复

**调用历史提问**

- 空输入框按 **↑**，调出最近一次自己的提问，显示「历史 n/m」。
- 继续按 **↑ / ↓** 切换；多行输入时，仅在首行或末行切换历史，其他位置仍正常移动光标。
- 到最新一条后再按 **↓**，或按 **Esc**，回到原草稿。
- 修改调出的文字后退出历史浏览，**不会自动发送**。历史内容以纯文本恢复，不重新附加原文件。
- 默认开启，可在「工具箱设置 → 常规」关闭。

**暂存长草稿，先问另一个问题**

1. 正在写长问题时，按 **Control+S / Ctrl+S**：保存当前草稿并清空输入框。
2. 输入并发送临时问题；下一条消息成功进入会话后，暂存草稿会恢复。发送失败不会消耗暂存内容。
3. 如果已开始写另一份草稿，不会直接覆盖它；可点「恢复」，把暂存内容放到现有草稿前面。
4. 还没发送临时问题时，空输入框再次按同一快捷键也能取回暂存内容。

已有暂存内容时不会静默覆盖它。附件上传中不能暂存，暂存内容由本地浏览器按用户、会话保存。

**删除与一次性恢复**

- 删除行：按编辑器的逻辑行处理，不是视觉换行。
- 删除前词：按文字、代码和富文本边界处理；有选区时，两种删除操作都优先删除选区。
- 恢复：只恢复最近一次通过插件快捷键删除的内容，成功一次后清空缓冲；下一次删除后才能再次恢复。
- 恢复不读取系统剪贴板，也不是替代所有编辑器撤销操作；上传中的附件受保护。

### 5. 快捷键一览与自定义

> **Mac 使用 Control，不是 Command（⌘）。** Mac 的 Option 对应 Windows / Linux 的 Alt。以下是默认值；自定义后，以插件设置和帮助中的实时显示为准。

| 操作 | macOS 默认键 | Windows / Linux 默认键 | 生效条件 |
| --- | --- | --- | --- |
| 打开会话搜索 | Control+F | Ctrl+F | 当前会话；可在设置修改 |
| 备用搜索入口 | Option+K | Alt+K | 当前会话；固定备用键 |
| 选择搜索结果 | ↑ / ↓ | ↑ / ↓ | 搜索面板中 |
| 补全最后一个词 | Tab | Tab | 搜索框有联想时 |
| 跳到选中的结果 | Enter | Enter | 搜索面板有匹配结果时 |
| 关闭搜索面板 | Esc | Esc | 面板打开时 |
| 调用 / 切换历史提问 | ↑ / ↓ | ↑ / ↓ | 输入框；按上节边界规则 |
| 退出历史，返回草稿 | Esc | Esc | 正在浏览历史提问时 |
| 暂存 / 取回草稿 | Control+S | Ctrl+S | 输入框聚焦；可修改 |
| 删除光标所在逻辑行 / 选区 | Control+U | Ctrl+U | 输入框聚焦；可修改 |
| 删除光标前一个词 / 选区 | Control+W | Ctrl+W | 输入框聚焦；可修改 |
| 恢复最近一次快捷键删除 | Control+Y | Ctrl+Y | 输入框聚焦；仅恢复一次；可修改 |

**修改方法**：进入「工具箱设置 → 常规」，找到「输入框快捷键」，点对应行的「修改」，按下新组合键，再点「保存」。Esc 取消录入，重复绑定会被拒绝，也可恢复默认快捷键。五项可自定义操作包括搜索、暂存、删除行、删除前词和恢复删除。

**Windows 浏览器可能保留 Ctrl+W 用于关闭标签页。** 建议先把「删除光标前一个词」改成不与浏览器冲突的组合键；浏览器保留的快捷键不能保证被插件拦截。

![常规设置中的输入框快捷键与逐项修改](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/shortcuts.webp)

### 6. 图片背景：上传、外链与实时预览

先进入设置：在 Coding 左侧「搜索」下方点 **「会话工具箱设置」**，无需打开会话；也可从会话刻度下方的设置图标，或账户菜单里的「会话工具箱」进入。

切到「背景」：

1. 点「上传图片 / MP4」选择文件，或在「媒体链接」选「图片」、填入直链，再点「应用链接」。
2. 等待检查、保存和预览。有效媒体加载后会自动启用背景，失败原因显示在预览上方。
3. 调整下面的效果，实时预览并自动在本地保存，无需另点全局保存。

支持 **JPG / PNG / WebP / GIF，最大 12 MB**，不接受上传 SVG。直链必须是可直接读取的 HTTP(S) 图片地址，不是包含图片的网页；HTTPS 页面需使用 HTTPS 媒体，避免混合内容拦截。

![上传图片后的本地背景与面板效果预览](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/background-image.webp)

### 7. 视频背景：静音循环的 MP4

在同一个「背景」页面上传 **MP4，最大 100 MB**；使用外链时先选「MP4」，再应用视频直链。推荐短一些、浏览器兼容的 **H.264 MP4**，扩展名是 MP4 不代表所有编码都能播放。

- 有效视频加载后，背景与设置预览默认静音、自动循环。
- 开启「播放视频背景」；若浏览器阻止自动播放，点「开始播放」。
- 页面隐藏时暂停；系统开启减少动态效果时保持静止画面。
- 关闭设置或离开背景页签时，预览暂停并释放其媒体来源，不在后台继续播放预览。
- 「视频已载入」表示保存成功，不保证浏览器已经开始播放；读取、格式、容量或播放失败会显示原因。

![MP4 已载入后的静音循环视频预览；此处为静态截图](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/background-video.webp)

### 8. 背景效果、停用与清除

| 设置 | 默认值 | 用途 |
| --- | --- | --- |
| 媒体不透明度 | 16% | 控制图片 / 视频本身的可见程度 |
| 遮罩 | 22% | 降低背景干扰，优先保证文字可读 |
| 卡片与输入框不透明度 | 22% | 调整会话卡片及提示词输入框 |
| 侧栏与顶栏不透明度 | 22% | 单独调整侧栏、顶栏和会话 Tab |
| 毛玻璃模糊 | 6px | 控制界面面板后的背景模糊 |
| 壁纸模糊 | 0px | 控制媒体本身的模糊 |
| 填充方式 | 铺满 | 可改成「完整」以保留完整画面 |

原生下拉菜单、选择列表、对话框，以及搜索和设置弹窗保持实色，不跟着面板透明度一起变透明。已有自定义效果不会被新默认值强行覆盖。

- **恢复默认效果**：重置上述参数，不删除媒体。
- **停用背景**：关闭效果，保留文件，之后可再开启。
- **清除背景**：删除当前账号 PC 背景的本地缓存，恢复原界面；不删除电脑上的原始文件。
- **替换媒体**：成功上传后原子替换旧缓存，并清理该账号 PC 背景的旧残留，只保留当前一份，不建立历史媒体库。

背景仅在 **PC 桌面端**生效。非桌面端隐藏整个「背景」页签，不加载背景图片、视频、透明或模糊效果。

![媒体、遮罩、面板、侧栏透明度与两种模糊的独立控制](https://raw.githubusercontent.com/jerrywu001/pi-roam-plugins/main/packages/conversation-nav/assets/screenshots/background-effects.webp)

### 9. 刷新、帮助与数据位置

- 会话右上角的刷新图标会**整页刷新**，每次必须二次确认，默认聚焦取消。先处理未发送草稿，避免丢失。
- 看到橘色「旧媒体安全策略」提示时，需要整页刷新后重新选择媒体；仅 Apply 插件不能替换已打开页面的 CSP。
- 搜索面板中的帮助入口可检索问题与答案，按主题展开，每次只展开一组；帮助会展示已配置的实际快捷键。
- 索引在当前页面处理，不发送给外部搜索或模型服务。书签、成功搜索词和暂存内容由浏览器保存。
- 常规偏好跟随 Pi 账号；背景效果与上传媒体保存在此浏览器的本地存储 / IndexedDB，不是聊天附件，不自动跨设备同步。外链由浏览器向提供方直接请求。

## 仓库与开发

需要 **Node.js ≥26.15.1**。公开开发 SDK 固定为 npm 可获取的 `1.11.0`，不复制或链接本机发行版依赖。

```sh
git clone https://github.com/jerrywu001/pi-roam-plugins.git
cd pi-roam-plugins
npm ci --ignore-scripts
npm run check
npm test
npm run pack:plugin -- conversation-nav
```

`packages/conversation-nav/` 是会话工具箱的现有技术目录，展示名称和 npm 包名已改为 Toolkit。根包是 private；`workspaces` 与 `chord.plugins` 指向 `packages/*`，后续插件在各自目录维护和独立发布。

新增插件：

```sh
npm run plugin:new -- my-plugin "My Plugin" "What this plugin does."
npm install --ignore-scripts
npm run format
npm run check
npm test
```

生成器只创建文件，不自动安装到当前 Pi，新插件默认关闭。

- [开发指南](docs/development.md)
- [发布指南](docs/releasing.md)：独立版本、打包审查、npm 发布及 GitHub tag。
- [Pi Roam 规范与仓库决策](docs/pi-roam-conventions.md)

CI 执行干净安装、清单、类型、Biome、插件检查、单元测试与源码打包检查。Package 工作流只生成审查用 artifact，不自动发布 npm，也不持有 npm token。

## 兼容性与许可

现有插件在 Pi Roam 1.10.0 上做过本机运行验证，公开开发检查使用 SDK 1.11.0；本次文档截图也使用隔离的 1.11.0 演示环境。peer 范围为 `^1.10.0`。部分 UI 适配依赖宿主 DOM 标记，升级 Pi 后仍需浏览器回归，不能只靠类型检查证明所有版本兼容。

[MIT](LICENSE)。每个插件包包含同一许可证。
