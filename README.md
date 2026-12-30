# 复习书房

[打开首页](https://ljy.shoper.work/) · [错题本](https://ljy.shoper.work/#wrong) · [学习进度](https://ljy.shoper.work/#chart)

本站使用 GitHub Pages 发布，所有页面都是静态 HTML、CSS 和 JavaScript，无需构建或登录。

| 科目 | 内容 | 练习入口 |
| --- | --- | --- |
| C 语言程序设计 | 8 周 145 道原题，另有 32 道自测、38 道手写和 3 组跟读 | [日常练习](https://ljy.shoper.work/c/) · [期末重点](https://ljy.shoper.work/c/#exam) |
| 中国近现代史纲要 | 7 章 245 道作业题，含单选 105 道、多选 70 道、判断 70 道 | [逐题练习](https://ljy.shoper.work/history/) · [题目与答案总览](https://ljy.shoper.work/history/#overview) |

C 语言期末重点页提供可打印的考试安排和复习单。编程题沿用 8 道练习册题，另加 1 道三档收费变式。单选专练从原题库筛出 129 道有明确单个标答的题。9 道填空改编题和 6 道读程序自编题使用独立题号，答错后进入同一个错题本。

近现代史每章 35 道题。1–15 为单选，16–25 为多选，26–35 为判断。保留作业原题号、选项顺序和参考答案。第 7 章单独编页。第五章第 27、32 题在原稿中相同，分别记录。核对后可按需查看原题和本题对应的答案格。175 道选择题各有四条选项解析，70 道判断题附理由。解析是复习补充，判分沿用作业答案。

[总览](https://ljy.shoper.work/history/#overview)直接列出题干和答案全文，可按章节、题型、错题、收藏或关键词筛选并打印。浏览总览不写入答题记录。[全卷 PDF](https://ljy.shoper.work/history/answers.pdf) 每章三页，点题号可在线重练。更新题库时，请同步核对 `history/explanations.js` 中同题号的解析顺序和 PDF 中的题目与答案。

## 进度与隐私

答题、收藏、草稿和偏好保存在当前浏览器的 localStorage 中。更换设备、浏览器或域名时不会自动同步。清除站点数据会清除这些记录。

C 语言沿用原来的 `c-finals-v3`，题目下标和顺序参与进度定位。近现代史使用 `modernCN.review.v2`，前两位为章号，后两位为章内题号。新题库独立记录进度、错题和收藏。新增题目时请保持旧题标识稳定。首页只合计原题，补充练习在学习进度中分列。

## 收录下一门课

1. 为科目建一个独立目录，例如 `math/`，将自测页命名为 `index.html`。相对引用的题库、样式和图片也放在该目录。仓库公开，发布前请检查截图和源文件中的个人信息。只接入可信代码，同一域名下的脚本有权读取其他科目的本地记录。
2. 在 [catalog.js](catalog.js) 的课程数组末尾添加一项。普通自测页可以先使用以下基础字段，题数、名称和路径按实际资料填写。

```js
{
  id: 'math', title: '高等数学', english: 'MATHEMATICS', path: 'math/',
  tone: 'green', scope: '章节练习', total: 50
}
```

3. 若使用独立封面，在条目中提供 `art` 图片路径。页面的 `head` 引入以下公共资源，给 `body` 添加 `data-subject="math"`，在正文前放置 `<div id="site-header"></div>`。将科目样式限定在内容容器内，避免影响导航和计时器。

```html
<link rel="stylesheet" href="../common.css">
<script src="../catalog.js"></script>
<script src="../common.js"></script>
```

4. 如果要汇总进度，为条目补上独立的 `storage` 键和 `read(state)`，返回 `done`、`ok`、错题键数组 `wrong`、每章进度数组 `units`。科目页处理 `?mode=next` 和 `?mode=wrong`。需要错题直达时，参照现有科目提供 `questions.js` 和 `describe(key)`，返回 `label`、`text` 和 `query`。每门课的题库使用不同的全局变量名。
5. 用同一站点地址测试开始练习、刷新续练、错题重练、返回首页和移动端布局。推送至 `main` 后由 GitHub Pages 发布，保留根目录的 `CNAME` 和 `.nojekyll`。
