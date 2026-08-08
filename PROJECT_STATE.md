# 肌骨康复智能体 V3 — 项目状态

> 最后更新: 2026-07-01

## 当前版本

自用版: `msk-rehab-app.html` (1257KB)
分享版: `MSK_Rehab_Agent_V3_Share.html` (1668KB，品牌+加密)

## 知识库规模

- **MD知识文件**: 167个 (含9大来源)
- **全文检索**: 4.8MB+ (Kisner 2.2MB / Neumann 1.1MB / 1510问 0.6MB)
- **微信文章**: 30+篇 (注射/阻滞/超声/影像/评估/治疗)
- **HTML嵌入**: 92个核心知识文件 + 3个全文本 + 深度融合引擎

## 核心架构

```
SKILL.md (V3.0, 400+行) — 6棵决策树 + 铁律 + 矛盾检测
CLAUDE.md — 入口 + 快捷命令
知识库 — 13个子目录
  ├── _cross-refs/ (5个): 深度融合引擎 + 对照矩阵 + 红旗
  ├── adaptive-trees/ (7个): 6病种CAT树 + 索引
  ├── gibbons-pelvis-sij/ (6个)
  ├── netter-orthopaedic-clinical-exam/ (6个)
  ├── kisner-therapeutic-exercise/ (8个)
  ├── kinesiology-musculoskeletal/ (4个): Neumann
  ├── ombregt-orthopaedic-medicine/ (4个)
  ├── micheo-msk-quick-reference/ (2个)
  ├── ortho-1510-qa/ (1个)
  ├── series-slides/ (2个)
  ├── wechat-articles/ (38个)
  └── 核心文件: 24个 (共识/评估/预测/干预/鉴别)
MCP工具: 5个 (pain_chronification / rtw_predictor / sij_assessment / drug_checker / case_similarity)
案例库: 20个 (全YAML frontmatter)
测试: 2个测试 + 12个对抗场景
build_msk_app.py — HTML构建脚本
build.py — MD构建脚本
fetch_wechat_favorites.py — 微信批量抓取
```

## HTML App 8种模式

| 模式 | 功能 |
|------|------|
| 💬 智能对话 (chat) | CAT 6层强制执行 + 每项声明标注完整引用 |
| 🚩 红旗筛查 (screen) | 红旗/黄旗分层排查 |
| 📝 结构化问诊 (intake) | CAT自适应6棵树入口 |
| 🔬 循证评估 (assess) | Netter Sn/Sp/LR + Cyriax |
| 📋 康复方案 (plan) | FITT-VP + MET + 注射 |
| 📋 病历书写 (record) | 门诊/SOAP/报告 3种模板 |
| 📄 报告生成 (report) | ICF编码 + 综合报告 |
| 📖 患者教育 (edu) | PNE框架 |

## 自用版 vs 分享版

| | 自用版 | 分享版 |
|------|------|------|
| 文件名 | msk-rehab-app.html | MSK_Rehab_Agent_V3_Share.html |
| Key | 预填 sk-e670... | 用户自输入 (msk_share_key) |
| 知识库 | 明文嵌入 | base64加密 |
| 品牌 | 无 | 王以文·郑大三附院·康复医学科 |
| 图片上传 | ✅ | ✅ |
| 聊天记录 | ✅ localStorage (60条) | ✅ |
| 引用标注 | ✅ 15条完整参考文献 | ✅ |

## 关键特性

- CAT 6层强制执行 (Layer1-6不可跳过)
- 每项声明标注完整引用 (作者/书名/版次/出版社/年份)
- 15条核心参考文献嵌入系统提示词
- ICF评定模块 (Cieza 2017核心组合 + 6病种扩展)
- 体检评估模板: 门诊/SOAP/报告
- 图片上传 (DeepSeek多模态API)
- 聊天记录持久化 (localStorage, 最多60条)
- 知识深度融合引擎 (deep-integration-master.md, 优先级99)
- JS语法验证 (Node.js --check)

## 待完成项

- [ ] 肉毒毒素下肢注射技巧
- [ ] 更多微信收藏文章抓取（需网络解封）
- [ ] MCP工具实际运行验证
