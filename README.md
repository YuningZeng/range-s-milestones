# Range S 项目历程

[打开公开网页](https://yuningzeng.github.io/range-s-milestones/)

## 编辑与补充

网页顶部的 **编辑/补充里程碑** 会进入 GitHub 在线编辑器，修改的是独立数据文件，不是网页表单：

[在线编辑 `_data/milestones.json`](https://github.com/YuningZeng/range-s-milestones/edit/main/_data/milestones.json)

1. 登录 GitHub。只有仓库所有者或获得此仓库写权限的协作者才能直接保存到仓库；无写权限者只能提出 fork/PR 建议，不能直接修改已发布网站。仓库所有者可在 **Settings → Collaborators** 邀请协作者，受邀者需接受邀请。
2. 修改事件的日期、标题、说明，或复制一个事件对象补充新事件。保持 JSON 的英文键名、双引号、逗号和括号有效，不支持注释或尾随逗号。
3. 点击 **Commit changes**，写下修改说明。如果可直接提交到 `main`，提交后会自动发布；若提交到新分支，需要将其合并到 `main` 才会发布。
4. 在仓库 **Actions → pages build and deployment** 查看部署结果。成功后刷新网页；自动构建通常需要几分钟。如果失败，旧网站不会被这次修改更新，应先修正数据或根据提交记录恢复。

**数据与网站均公开，请勿填写个人信息、密钥或保密项目内容。**

## 数据字段

`groups` 是时间线分组，按文件中的顺序显示；每组的 `label` 是月份标题，`events` 是该组的事件列表。网站不会自动按日期排序，请手动放在正确位置。

| 字段 | 含义 |
|---|---|
| `type` | 分类：`project` 项目节点、`work` 拟定工作、`risk` 风险待确认；请使用这三个值之一，以保留筛选与配色 |
| `date` | 左侧日期文字，例如 `03.15`、`02.17–19` 或 `TR1 前` |
| `note` | 日期下面的小字，例如 `2027`、`假设`、`预留` |
| `title` | 事件标题 |
| `description` | 事件详细说明 |
| `tag` | 右侧分类文字，应与 `type` 的语义一致 |
| `milestone` | 可选；为布尔值 `true` 时，该事件同时显示在顶部里程碑条 |
| `milestoneName` | 顶部节点名称，设为里程碑时需要，例如 `TR4` |
| `milestoneDate` | 顶部节点日期，设为里程碑时需要，例如 `2027 / 03.10` |

补充普通事件示例（复制到对应 `events` 数组，注意与相邻对象之间的逗号）：

```json
{
  "type": "work",
  "date": "03.16",
  "note": "拟定，待确认",
  "title": "填写新增工作",
  "description": "填写工作内容、依赖和需要确认的事项。",
  "tag": "拟定工作"
}
```

`overview` 控制“关键路径”三张摘要卡。`number` 是卡片编号，`title` 是标题，正文由 `before` + 加粗的 `strong` + `after` 组成。修改重要日期时，请同步检查摘要、关联事件与顶部里程碑日期；网站不自动推算日期或判断风险。

年份、假期和未确认交期依然是计划假设，更新时请保留真实的确认状态。页面顶部的观察窗口和说明是 `index.html` 中的固定文案，若计划范围改变也需要同步更新。

## 发布方式

GitHub Pages 从 `main` 分支根目录构建。Jekyll 读取 `_data/milestones.json`，通过 `index.html` 的 Liquid 模板生成静态网页。查看页面不需要 GitHub 登录，也不依赖浏览器实时加载数据；修改数据文件并提交后，由 Pages 重新生成网页。
