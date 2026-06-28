# AI Workflow 与 Prompt 设计

## 1. 设计目标

AI Workflow 的目标不是一次性生成一篇看似完整的文书，而是稳定地产出可编辑、可追溯、符合目标项目要求的文书初稿。

推荐拆成多个阶段：

1. 材料提取。
2. 学生档案结构化。
3. 申请目标理解。
4. 素材匹配。
5. 大纲生成。
6. 全文生成。
7. 自检和调整。
8. 保存版本。

## 2. 为什么不要只做单 prompt

单 prompt 的问题：

- 输入过长时容易忽略关键信息。
- 容易编造学生经历。
- 不利于控制字数和结构。
- 不利于定位失败原因。
- 不利于版本管理和成本优化。

多阶段 workflow 的好处：

- 每一步都能检查结果。
- 可针对不同文书类型复用模块。
- 可记录中间产物。
- 后期更容易优化质量。

## 3. 推荐 Workflow

```mermaid
flowchart TD
    A[上传材料] --> B[OCR/文本提取]
    B --> C[学生档案结构化]
    C --> D[老师校对]
    D --> E[申请目标理解]
    E --> F[素材匹配]
    F --> G[生成大纲]
    G --> H[生成全文]
    H --> I[一致性检查]
    I --> J[字数/风格调整]
    J --> K[保存文书版本]
```

## 4. 学生档案结构化

输入：

- 简历文本。
- 问卷文本。
- 成绩单 OCR 文本。
- 其他材料。

输出：

```json
{
  "basic_info": {},
  "education": [],
  "tests": [],
  "activities": [],
  "research": [],
  "internships": [],
  "awards": [],
  "skills": [],
  "career_goals": [],
  "personal_traits": [],
  "potential_storylines": [],
  "missing_information_questions": []
}
```

要求：

- 不确定的信息标记为 uncertain。
- 不要编造不存在的经历。
- 对明显缺失的信息提出追问。
- 输出结构化 JSON，便于老师校对。

## 5. 申请目标理解

输入：

- 学校。
- 专业。
- 项目链接或项目简介。
- 课程兴趣。
- 导师方向。
- 文书要求。
- 字数要求。

输出：

```json
{
  "program_focus": [],
  "skills_expected": [],
  "courses_to_reference": [],
  "faculty_or_research_match": [],
  "career_fit": [],
  "essay_constraints": [],
  "recommended_angle": ""
}
```

## 6. 素材匹配

目标：

从学生档案中挑选与申请目标最匹配的素材。

输出：

```json
{
  "selected_experiences": [
    {
      "experience_id": "exp_001",
      "reason": "matches research interest in HCI",
      "suggested_usage": "main body paragraph 1"
    }
  ],
  "weaknesses": [],
  "questions_for_writer": []
}
```

规则：

- 素材必须来自学生档案。
- 不允许凭空添加经历。
- 可提出需要老师补充的问题。

## 7. 大纲生成

输出：

```json
{
  "thesis": "",
  "paragraphs": [
    {
      "purpose": "",
      "key_points": [],
      "evidence": [],
      "target_word_count": 150
    }
  ],
  "tone": "",
  "risks": []
}
```

文书老师应能在大纲阶段发现方向是否跑偏。

## 8. 全文生成

输入：

- 校对后的学生档案。
- 申请目标理解。
- 素材匹配结果。
- 大纲。
- 文书类型要求。

输出：

- 英文文书正文。
- 字数。
- 使用素材列表。
- 可能需要老师确认的点。

要求：

- 避免过度夸张。
- 避免模板化开头。
- 避免虚构经历和成果。
- 避免把所有经历堆在一起。
- 体现学生和项目的匹配。

## 9. 自检

自检项：

- 是否满足字数要求。
- 是否覆盖文书题目。
- 是否引用了目标项目课程/方向。
- 是否存在未在学生档案中出现的事实。
- 是否有明显 AI 腔。
- 是否逻辑连贯。
- 是否有空泛表达。

输出：

```json
{
  "passed": true,
  "issues": [],
  "revision_suggestions": []
}
```

## 10. 文书类型

### PS / SOP

关注：

- 学术兴趣来源。
- 经历证据。
- 项目匹配。
- 未来目标。

### 美本 Common App Essay

关注：

- 个人故事。
- 成长变化。
- 具体场景。
- 声音真实。

### 英本文书

关注：

- 学术兴趣。
- 课程匹配。
- 阅读/项目/竞赛。
- 专业动机。

### 推荐信

关注：

- 推荐人身份。
- 观察场景。
- 具体例子。
- 能力评价。

### 简历润色

关注：

- 动词。
- 量化成果。
- 结构。
- 与目标专业相关性。

## 11. Prompt 版本管理

每个 prompt 都要有版本号：

- `profile_extraction_v1`
- `target_analysis_v1`
- `material_matching_v1`
- `outline_generation_v1`
- `essay_generation_v1`
- `essay_review_v1`

生成任务中保存：

- workflow_type
- workflow_version
- prompt_version
- model_name
- input_snapshot
- output

## 12. 降 AI 率的产品表达

不建议把「降 AI 率」作为公开卖点。

更合适的表达：

- 提升表达自然度。
- 减少模板感。
- 保留学生个人声音。
- 帮助老师进入精修阶段。

产品功能可以做：

- 语气自然化。
- 模板化表达检查。
- 空泛表达检查。
- 学生素材一致性检查。

不要把产品包装成规避检测工具。

