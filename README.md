# Frameform 动效工作台

公开源码的 DeepSeek Harness 插件，本地运行、不上传素材。自带 11 个可编辑场景，支持批量添加、重新排序、调整动作时长、桌面与手机画幅，以及单幕或整片 MP4 导出。Outfit 和 MiSans 独立选择，字体、模板与旅行卡片示例均随包提供。

## 安装

1. 克隆公开仓库（网络受限时也可以直接下载 ZIP 解压）：

   ```sh
   gh repo clone unhurriedly/dsh-frameform
   ```

   已有本地完整检出时跳过克隆。选一个长期保留的目录；本地安装可能链接到检出目录。
2. 在 DeepSeek Harness 中打开「插件 → 添加插件」，选择本地目录，指定仓库根目录（包含 `package.json` 和 `cordis.patch.yml`），不是 `source` 或 `studio` 子目录。也可以要求当前 Harness 助手调用 `plugin_manager` 的 `install_bundle`，把 `target` 设为仓库根目录的绝对路径。按提示批准安装。
3. 检查插件管理器显示 Frameform 已启用。若安装返回需要重启，请先重启 Harness 再打开工作台。无需 `npm install`、构建或启动独立服务器。

## 使用

点击 Harness 左侧面板列表中的 **Frameform** 打开编辑器，再点击「添加场景」。编辑内容会自动保存在本机浏览器中，切到其他面板查资料、再切回来时会自动恢复上次的分镜与素材。

添加一个或多个场景，在参数区修改文字、字体、背景或视频素材。拖动时间轴分隔线调整相邻动作的占比；导出前选好画幅和「当前场景」或「完整分镜」。请保持页面处于前台直到下载完成。浏览器需支持 Canvas 捕获和 MP4 MediaRecorder 编码；导出无音轨。

分镜、参数、背景图与导入视频会自动保存在本机；重载 Harness 后仍会恢复。清除浏览器站点数据或在另一个浏览器打开则不会保留，仍建议及时导出成片。示例标志可以替换，不代表官方合作。

## 开发与卸载

`source/` 是可编辑源文件，`studio/index.html` 由构建脚本生成（不入库）。使用 Node.js 从仓库根目录重新生成页面：

```sh
node source/build-story.cjs
node build-client.mjs
```

在「插件」中停用或移除 Frameform 即可卸载；无需手工修改 profile。第三方字体与示例图的来源和再分发注意事项见 [ASSETS.md](./ASSETS.md)。
