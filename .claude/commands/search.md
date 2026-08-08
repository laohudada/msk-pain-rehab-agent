---
name: search
description: 在MSK疼痛知识库中搜索 — 指定关键词，返回相关知识片段、文件路径和循证摘要
---

# /search — 知识库搜索

## 触发条件
用户输入: `/search <关键词>` 或 `/search <关键词> --deep`

## 执行流程

### 1. 确定搜索范围
- 默认: `references/knowledge/` 所有.md文件
- `--deep`: 包含 `_extracted/` 原始提取文本

### 2. 执行搜索
使用Grep在知识库中搜索关键词:
```
Grep pattern="<关键词>" path="D:\智能体\msk-pain-rehab-agent\references\knowledge"
```

### 3. 结果整理
对每个匹配结果:
1. 文件路径 (可点击)
2. 匹配行上下文 (±3行)
3. 所属知识类别 (原著教材/专家共识/微信等)

### 4. 循证标注
如果找到指南/共识相关结果:
- 标注指南年份和推荐等级 (GRADE A/B/C)
- 标注来源文件

### 5. 输出摘要
- 匹配文件数 + 匹配行数
- 按来源分组
- 高亮最相关结果

### 6. 如果没有结果
```
未在知识库中找到匹配"<关键词>"的内容。
建议:
- 尝试扩宽搜索词 (如 "low back" → "lumbar")
- 尝试英文同义词
- 查看 knowledge/README.md 获取全目录
- 此条目可能需要人工补充到知识库
```

## 代理模式 (--deep)
使用 Explore agent 执行深度搜索，覆盖 `references/knowledge/` + `_extracted/`
