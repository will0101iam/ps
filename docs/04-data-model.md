# 数据模型设计

## 1. 设计原则

- 从第一天支持多租户字段，即使 UI 暂时不开放企业管理。
- 所有核心业务数据都要归属 `organization_id`。
- 文书和学生档案都要有版本。
- 用量必须记流水，不只记余额。
- 文件只存对象存储地址，不存数据库二进制。
- AI 生成任务必须可追溯。

## 2. 实体关系

```mermaid
erDiagram
    organizations ||--o{ organization_members : has
    users ||--o{ organization_members : joins
    organizations ||--o{ students : owns
    students ||--o{ student_source_files : has
    students ||--o{ student_profile_versions : has
    students ||--o{ application_targets : applies
    application_targets ||--o{ documents : has
    documents ||--o{ document_versions : has
    documents ||--o{ generation_tasks : generated_by
    organizations ||--o{ usage_ledger : records
    organizations ||--o{ payments : pays
    organizations ||--o{ event_logs : emits
```

## 3. 表设计

### organizations

组织/机构。

字段：

- id
- name
- type: individual / studio / agency
- status: active / suspended
- owner_user_id
- created_at
- updated_at

### users

用户。

字段：

- id
- email
- phone
- password_hash
- name
- avatar_url
- status
- last_login_at
- created_at
- updated_at

### organization_members

用户和组织的关系。

字段：

- id
- organization_id
- user_id
- role: owner / admin / writer
- status
- joined_at
- created_at

唯一约束：

- organization_id + user_id

### students

学生主表。

字段：

- id
- organization_id
- owner_user_id
- name
- application_level: undergraduate / master
- application_track: us_undergrad / uk_undergrad / us_master / commonwealth_master
- current_school
- current_major
- gpa
- target_entry_year
- status
- created_at
- updated_at

说明：

- 只放常用检索字段。
- 复杂档案内容放 `student_profile_versions.profile_json`。

### student_source_files

学生原始材料文件。

字段：

- id
- organization_id
- student_id
- uploaded_by
- file_name
- file_type: resume / transcript / questionnaire / writing_sample / other
- mime_type
- size_bytes
- storage_bucket
- storage_key
- checksum
- extracted_text
- ocr_status: pending / succeeded / failed
- ocr_error
- created_at

### student_profile_versions

学生档案版本。

字段：

- id
- organization_id
- student_id
- version_number
- source: ai_extracted / manual_edit / imported
- profile_json
- extracted_from_file_ids
- created_by
- created_at

`profile_json` 示例：

```json
{
  "education": [],
  "tests": [],
  "activities": [],
  "research": [],
  "internships": [],
  "awards": [],
  "skills": [],
  "career_goals": [],
  "personal_traits": [],
  "writing_materials": []
}
```

### application_targets

申请目标。

字段：

- id
- organization_id
- student_id
- created_by
- application_level
- application_track
- school_name
- program_name
- degree_name
- country_or_region
- program_url
- interested_courses
- faculty_or_research_direction
- program_features
- career_goal_for_program
- essay_requirements
- deadline
- status
- created_at
- updated_at

说明：

- 这是高频复用对象。
- 不要把学校/专业信息只作为一次生成的临时输入。

### documents

文书主表。

字段：

- id
- organization_id
- student_id
- application_target_id
- document_type: ps / sop / essay / recommendation_letter / resume_polish / research_proposal / other
- title
- target_word_count
- language: en / zh
- status: draft / final / archived
- created_by
- created_at
- updated_at

### document_versions

文书版本。

字段：

- id
- organization_id
- document_id
- version_number
- source: ai_generated / manual_edit / ai_revision
- content
- content_word_count
- note
- generation_task_id
- created_by
- created_at

### generation_tasks

生成任务。

字段：

- id
- organization_id
- student_id
- application_target_id
- document_id
- requested_by
- workflow_type
- workflow_version
- provider
- model_name
- input_snapshot_json
- prompt_version
- status: pending / running / succeeded / failed / cancelled
- error_code
- error_message
- input_tokens
- output_tokens
- cost_amount
- cost_currency
- latency_ms
- credit_ledger_id
- started_at
- finished_at
- created_at

说明：

- `input_snapshot_json` 保存生成时使用的学生档案摘要和申请目标摘要，避免后续档案修改导致历史任务不可追溯。
- 不建议长期保存完整 prompt 到第三方日志系统，但业务库可按权限保存必要内容。

### usage_ledger

额度流水。

字段：

- id
- organization_id
- user_id
- type: purchase / pre_hold / consume / refund / adjustment
- amount
- balance_after
- related_payment_id
- related_generation_task_id
- note
- created_at

规则：

- 生成前：插入 pre_hold，余额减少。
- 生成成功：pre_hold 转 consume，或另记 consume。
- 生成失败：插入 refund，余额增加。
- 后台充值：插入 adjustment 或 purchase。

### payments

支付订单。

字段：

- id
- organization_id
- user_id
- provider: manual / wechat_pay / alipay
- provider_order_id
- package_name
- amount
- currency
- credits
- status: pending / paid / failed / refunded
- paid_at
- created_at
- updated_at

### event_logs

产品埋点。

字段：

- id
- organization_id
- user_id
- event_name
- entity_type
- entity_id
- properties_json
- created_at

注意：

- `properties_json` 不应包含学生原文、文书正文、完整 prompt。

### ai_cost_logs

AI 成本日志。

字段：

- id
- organization_id
- generation_task_id
- provider
- model_name
- input_tokens
- output_tokens
- cost_amount
- cost_currency
- latency_ms
- created_at

## 4. 多租户隔离

每个业务查询都必须带 `organization_id`。

建议：

- 服务端从用户 session 中取当前组织。
- 不信任前端传入的 organization_id。
- 后端统一封装 Repository/Service 层，避免漏掉租户过滤。

## 5. 索引建议

MVP 必备索引：

- students: organization_id, owner_user_id, updated_at
- application_targets: organization_id, student_id
- documents: organization_id, student_id, application_target_id
- document_versions: document_id, version_number
- generation_tasks: organization_id, status, created_at
- usage_ledger: organization_id, created_at
- event_logs: organization_id, event_name, created_at

## 6. 数据保留策略

建议默认：

- 原始文件：用户主动删除前保留。
- 文书版本：用户主动删除前保留。
- 生成任务：至少保留 180 天。
- AI 成本日志：至少保留 1 年。
- 埋点日志：可按 180 天聚合归档。

删除学生时：

- 软删除学生。
- 标记相关文件待删除。
- 异步删除对象存储。
- 保留必要账务记录，但脱敏学生标识。

