# 学生档案字段表

## 1. 设计原则

学生档案分为两类材料：

- 学生简历：事实型材料，适合 OCR/LLM 识别成结构化字段。
- 脑暴素材：故事型材料，通常是长文档，保留原文为主，后续再抽取主题、故事和动机。

简历字段不应拆得过细。经历类信息统一使用「标题/机构/角色/时间/详情」结构，避免老师校对成本过高，也降低 OCR/LLM 识别失败率。

本字段表明确排除以下简历字段：

- LinkedIn / GitHub / Portfolio / 个人网站
- 单独的志愿服务和社会实践分类
- 单独的职业目标
- 个人总结 / Profile / Summary
- AI 派生字段，例如亮点总结、专业匹配点、弱项提醒

这些内容如果出现在简历中，可以保留在对应经历的 `detail` 或脑暴素材中，不作为独立简历字段。

## 2. 顶层结构

```json
{
  "resume": {
    "basic_info": {},
    "education": [],
    "test_scores": [],
    "research_experiences": [],
    "project_experiences": [],
    "internship_work_experiences": [],
    "activities": [],
    "awards": [],
    "publications_and_works": [],
    "skills_detail": ""
  },
  "brainstorm": {
    "raw_text": "",
    "source_files": []
  }
}
```

## 3. 学生简历字段

### 3.1 基础信息

字段：

- `chinese_name`：中文名
- `english_name`：英文名
- `email`：邮箱
- `phone`：手机号
- `current_school`：当前学校
- `current_college`：当前学院/院系
- `current_major`：当前专业
- `current_grade`：当前年级
- `expected_graduation_date`：预计毕业时间
- `application_level`：申请阶段，本科/硕士
- `application_track`：申请方向，美本/英本/美硕/英联邦硕士
- `target_entry_year`：目标入学年份

示例：

```json
{
  "chinese_name": "张三",
  "english_name": "San Zhang",
  "email": "student@example.com",
  "phone": "+86 13800000000",
  "current_school": "某某大学",
  "current_college": "经济学院",
  "current_major": "金融学",
  "current_grade": "大三",
  "expected_graduation_date": "2027-06",
  "application_level": "master",
  "application_track": "commonwealth_master",
  "target_entry_year": "2027"
}
```

### 3.2 教育背景

可多条。

字段：

- `school_name`：学校名称
- `degree_level`：学位/学历阶段
- `college`：学院/院系
- `major`：专业
- `minor`：辅修，可选
- `start_date`：入学时间
- `end_date`：毕业时间
- `gpa`：GPA
- `gpa_scale`：GPA 满分制
- `ranking`：排名/百分比，可选
- `relevant_courses`：核心课程/相关课程
- `extra_detail`：交换、暑校、荣誉项目或其他补充信息

示例：

```json
{
  "school_name": "某某大学",
  "degree_level": "bachelor",
  "college": "经济学院",
  "major": "金融学",
  "minor": "统计学",
  "start_date": "2023-09",
  "end_date": "2027-06",
  "gpa": "3.78",
  "gpa_scale": "4.0",
  "ranking": "Top 10%",
  "relevant_courses": "Corporate Finance, Econometrics, Financial Accounting",
  "extra_detail": "2025 年暑期参加某某大学交换项目"
}
```

### 3.3 标化考试和语言成绩

可多条。

字段：

- `test_type`：考试类型
- `total_score`：总分/等级
- `sub_scores`：单项成绩
- `test_date`：考试日期
- `note`：备注

考试类型示例：

- TOEFL
- IELTS
- GRE
- GMAT
- SAT
- ACT
- AP
- A-Level
- IB
- Duolingo
- Other

示例：

```json
{
  "test_type": "IELTS",
  "total_score": "7.5",
  "sub_scores": "Listening 8.0, Reading 8.0, Writing 7.0, Speaking 7.0",
  "test_date": "2025-08",
  "note": ""
}
```

### 3.4 科研经历

可多条。

字段：

- `title`：项目/课题名称
- `organization`：所属机构/实验室/导师
- `role`：角色
- `start_date`：开始时间
- `end_date`：结束时间
- `detail`：详情

`detail` 统一承载：

- 研究问题
- 使用方法/工具/技术
- 个人贡献
- 结果/发现
- 论文/海报/会议/发表情况
- 与申请专业相关的信息

示例：

```json
{
  "title": "消费者金融行为研究",
  "organization": "某某大学行为经济学实验室，导师：李教授",
  "role": "Research Assistant",
  "start_date": "2025-03",
  "end_date": "2025-12",
  "detail": "参与问卷设计和数据清洗，使用 Stata 对 1200 份样本进行回归分析，协助撰写研究报告，研究结果用于解释年轻消费者的储蓄和信贷行为。"
}
```

### 3.5 项目经历

可多条。

字段：

- `title`：项目名称
- `project_type`：项目类型
- `role`：角色
- `start_date`：开始时间
- `end_date`：结束时间
- `detail`：详情

项目类型示例：

- 课程项目
- 独立项目
- 团队项目
- 商业项目
- 开源项目
- 其他

`detail` 统一承载：

- 项目背景
- 项目目标
- 具体任务
- 使用工具/技术
- 个人贡献
- 结果产出
- 量化成果
- 遇到的挑战
- 解决方案

示例：

```json
{
  "title": "二手交易平台用户增长分析",
  "project_type": "课程项目",
  "role": "Team Leader",
  "start_date": "2025-09",
  "end_date": "2025-12",
  "detail": "带领 4 人团队分析平台用户留存数据，使用 SQL 和 Python 完成数据清洗与分群，提出针对新用户首周留存的运营建议，并在课程展示中获得 A。"
}
```

### 3.6 实习/工作经历

可多条。

字段：

- `company_or_organization`：公司/机构名称
- `department`：部门
- `position`：岗位名称
- `location`：地点，可选
- `start_date`：开始时间
- `end_date`：结束时间
- `detail`：详情

`detail` 统一承载：

- 工作职责
- 核心项目
- 使用工具/方法
- 个人贡献
- 量化结果
- 获得的能力

示例：

```json
{
  "company_or_organization": "某某证券",
  "department": "研究所",
  "position": "Research Intern",
  "location": "上海",
  "start_date": "2025-06",
  "end_date": "2025-08",
  "detail": "协助消费行业研究员整理公司财报和行业数据，参与 3 份周报的数据更新，使用 Excel 建立可比公司估值表，并完成一份关于新消费品牌渠道策略的内部简报。"
}
```

### 3.7 活动/社团/志愿服务/社会实践

合并为一个大类，可多条。

字段：

- `title`：活动名称
- `organization`：组织/机构名称
- `activity_type`：活动类型
- `role`：角色
- `start_date`：开始时间
- `end_date`：结束时间
- `detail`：详情

活动类型示例：

- 社团
- 志愿服务
- 社会实践
- 校园活动
- 公益项目
- 领导力活动
- 其他

`detail` 统一承载：

- 活动内容
- 负责事项
- 组织规模
- 影响人数
- 结果成果
- 个人成长
- 体现的品质

示例：

```json
{
  "title": "乡村金融教育公益项目",
  "organization": "学生公益协会",
  "activity_type": "志愿服务",
  "role": "Project Coordinator",
  "start_date": "2024-10",
  "end_date": "2025-04",
  "detail": "协调 12 名志愿者为县域高中生设计基础金融课程，负责课程安排、志愿者培训和反馈收集，累计服务约 180 名学生。"
}
```

### 3.8 竞赛和奖项

可多条。

字段：

- `title`：奖项/竞赛名称
- `issuer`：颁发机构/主办方
- `level`：获奖等级
- `date`：获奖时间
- `detail`：详情

`detail` 统一承载：

- 竞赛规模
- 获奖比例
- 奖项含金量
- 相关领域
- 说明备注

示例：

```json
{
  "title": "全国大学生数学建模竞赛",
  "issuer": "中国工业与应用数学学会",
  "level": "省级一等奖",
  "date": "2025-10",
  "detail": "团队负责金融风险预测题目，本人主要承担数据处理和模型解释部分。"
}
```

### 3.9 论文、出版和作品

可多条。

字段：

- `title`：标题
- `work_type`：类型
- `role`：作者/个人角色
- `platform`：发布平台/期刊/会议
- `status`：状态
- `date`：时间
- `detail`：详情

类型示例：

- 论文
- 出版物
- 作品集
- 设计作品
- 视频
- 文章
- 代码作品
- 其他

状态示例：

- 已发表
- 已录用
- 投稿中
- 进行中
- 已完成

示例：

```json
{
  "title": "Digital Payment Adoption among Young Consumers",
  "work_type": "论文",
  "role": "Second Author",
  "platform": "校级本科生研究论坛",
  "status": "已发表",
  "date": "2025-05",
  "detail": "负责文献综述和部分实证分析，论文获得论坛优秀论文奖。"
}
```

### 3.10 技能

浓缩为一个字段。

字段：

- `skills_detail`：技能详情

示例：

```json
{
  "skills_detail": "Python, R, Stata, SPSS, Tableau, SQL, Excel；熟悉基础机器学习模型；英语流利，法语 B1；熟练使用 Photoshop 和 Figma。"
}
```

## 4. 脑暴素材字段

脑暴素材通常是长文档，不建议在 MVP 阶段强行拆成大量字段。

字段：

- `raw_text`：脑暴原文
- `source_files`：来源文件列表

后续可以增加 AI 辅助抽取，但不作为简历字段的一部分：

- 主题标签
- 重要人生经历
- 学术兴趣来源
- 专业动机
- 挫折与挑战
- 价值观
- 性格特质
- 适合本科主文书的故事
- 适合硕士 PS/SOP 的素材
- 待追问问题

## 5. OCR/LLM 识别要求

### 5.1 输出要求

OCR/LLM 从简历识别后，应输出结构化 JSON：

```json
{
  "basic_info": {},
  "education": [],
  "test_scores": [],
  "research_experiences": [],
  "project_experiences": [],
  "internship_work_experiences": [],
  "activities": [],
  "awards": [],
  "publications_and_works": [],
  "skills_detail": ""
}
```

### 5.2 缺失字段处理

规则：

- 简历里没有的信息填空字符串或空数组。
- 不确定的信息不要编造。
- 如果某段经历无法判断分类，优先放入最接近的大类，并在 `detail` 中保留原文。
- 如果日期格式不统一，先保留原文，后续再做标准化。

### 5.3 经历类统一结构

科研、项目、实习/工作、活动类信息尽量保持相似结构：

```json
{
  "title": "",
  "organization": "",
  "role": "",
  "start_date": "",
  "end_date": "",
  "detail": ""
}
```

其中：

- 项目经历使用 `project_type` 补充类型。
- 实习/工作经历使用 `company_or_organization`、`department`、`position`。
- 活动经历使用 `activity_type` 补充类型。

## 6. 表单设计建议

老师校对页面不应把每个细节都做成密密麻麻的小输入框。

建议：

- 基础信息、教育背景、考试成绩使用结构化表单。
- 经历类信息使用卡片列表。
- 每张经历卡片只展示标题、机构、角色、时间和详情。
- `detail` 使用大文本框。
- 支持老师新增、删除、拖拽排序经历。
- 支持保留 OCR 原文对照。

这样既能让数据结构清晰，也不会让老师陷入繁琐校对。

