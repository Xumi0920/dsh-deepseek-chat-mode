# dsh-deepseek-chat-mode

> **DeepSeek Chat ⇄ Work mode for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).**
> 点 DSH 左上角品牌区，全屏打开 DeepSeek 网页版；聊完一键把对话交接成新的 DSH 任务。

[![tests](https://github.com/Xumi0920/dsh-deepseek-chat-mode/actions/workflows/test.yml/badge.svg)](https://github.com/Xumi0920/dsh-deepseek-chat-mode/actions/workflows/test.yml)

> **不是 DeepSeek 官方项目。** 读取公开分享链接与内嵌网页的当前对话；DeepSeek 网页改版
> 可能导致失效，详见[已知限制](#已知限制)。English: a DSH plugin that turns DeepSeek web
> chat into a Chat ⇄ Work mode switch with one-click handoff to a new DSH task. Not an
> official DeepSeek product; depends on DeepSeek web internals and the DSH Desktop profile
> for the embedded browser.

## 安装

需要 **DSH Desktop profile**（全屏内嵌网页依赖官方右侧栏浏览器包）。安装后如界面未出现，
重新加载页面一次。

### 方式 A：让 DSH 智能体安装（推荐）

1. 克隆仓库到本机：

   ```bash
   git clone https://github.com/Xumi0920/dsh-deepseek-chat-mode.git
   ```

2. 在 DSH 里对智能体说：

   > 用 plugin_manager install_bundle 安装 `<仓库绝对路径>`

   安装成功后插件会出现在插件列表中，并自动启用 `deepseek-chat-mode` 这一行。

3. 重新加载 DSH 页面，左侧栏左上角品牌区即出现模式开关。

### 方式 B：手动加入 profile 依赖（进阶）

编辑 `~/.dsh/profiles/<profile>/package.json`：

```json
{
  "dependencies": {
    "@xumi0920/dsh-deepseek-chat-mode": "github:Xumi0920/dsh-deepseek-chat-mode"
  },
  "dsh": {
    "profile": {
      "bundles": ["@xumi0920/dsh-deepseek-chat-mode"]
    }
  }
}
```

然后重启 DSH（或用插件管理启用该 bundle）。

### 方式 C：npm（规划中）

计划发布到 npm（`@xumi0920/dsh-deepseek-chat-mode`）并提交到 DSH 插件索引。

## 使用

- **工作态**：左上角显示官方鲸鱼 logo + `DeepSeek` 字样 + 黑底倒色铭牌 **Harness**。
- **点一下**：右侧栏全屏打开 DeepSeek 网页版；鲸鱼、`DeepSeek` 字样和铭牌一起变成
  DeepSeek 蓝，铭牌显示 **Chat**。
- **再点一下**：收起聊天，回到 DSH 工作台（品牌恢复黑色 Harness）。
- 聊天页签按 Session 记忆并**复用**：不会每点一次就多开一个网页；被关掉后才重新创建。
- 聊天页底部悬浮条：
  - **用这段对话新建 DSH 任务**：读取当前对话 → 创建任务 → 自动跳转；
  - **分享链接导入**：打开导入弹窗；
  - **收起**：回到工作台。

分享链接导入：在 DeepSeek 网页版点「分享」→「创建分享链接」→ 复制，然后进入聊天态
点悬浮条「分享链接导入」，弹窗会自动读取剪贴板并预览；点「创建任务并开始」即可。

Agent 工具：在任意会话中让 Agent 读取公开分享链接（例如
`用 deepseek_share_import 读一下 https://chat.deepseek.com/share/xxxx`），工具会返回整理好的
Markdown 转录（不创建任务）。

## 隐私与安全

- 不保存任何 DeepSeek 账号凭据；分享链接请求使用公开接口、无需登录态；
- 交接时只读取**当前正在看的对话**，内容成为 DSH 任务的对话记录（由你的 DSH 配置掌管）；
- 仅在 `localStorage` 保存两个小偏好（可选任务指令、聊天页签 id）；
- 无遥测、无第三方上报；本地路由只接受同源请求。

完整威胁模型见 [SECURITY.md](SECURITY.md)。

## 已知限制

- **Desktop profile 才支持全屏内嵌网页**；Web profile 只能降级使用系统浏览器 + 分享链接导入。
- 内嵌网页的登录态遵循官方右侧栏浏览器的限制：**应用重启后不保留**，需要重新登录一次；
  想用持久登录态可改用系统浏览器 + 分享链接导入。
- 聊天内抓取采用"滚动读取页面文本"，可能混入少量界面文字；超长对话可能不完整。
  需要更完整/可复现的导入时，优先用分享链接。
- 依赖 DeepSeek 网页内部接口与页面结构，网页改版可能失效；失败会如实报错。

## 开发与测试

```bash
npm test            # 离线单测（node:test，无依赖）
npm run test:live   # 可选：真实联网冒烟，需传入分享链接
```

Node 22+。仓库的不变量由 `test/repo.test.mjs` 检查；维护约定与非自动化判断见
[AGENTS.md](AGENTS.md)。

## License

[MIT](LICENSE) © 2026 Xumi0920. 内嵌的 DeepSeek 品牌图形由 DeepSeek 以 MIT 授权，
见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
