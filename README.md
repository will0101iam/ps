# 留学申请文书 AI SaaS 产品文档

本仓库用于沉淀一个面向留学文书老师和留学机构的 AI 文书生产工作台方案。

产品目标不是做一个简单的「输入信息、输出文书」工具，而是做一套围绕文书老师真实工作流的 B 端 SaaS：学生档案管理、申请目标管理、材料解析、文书生成、版本管理、用量计费和团队协作。

## 一句话定位

面向国内留学机构、独立文书老师和兼职文书老师的 AI 文书生产工作台，帮助老师把学生材料快速结构化，并针对不同学校、专业和文书类型生成可编辑的高质量初稿。

## 核心判断

- 方向值得做：目标用户有高频、重复、明确付费场景。
- 早期不要做成完整 CRM：先验证「学生档案 + 申请目标 + 文书生成 + 版本保存 + 次数包」。
- 应按 B 端 SaaS 预留多租户模型：数据库从第一天带 `organization_id`，但 UI 可以先做单账号。
- 不建议把 Claude 作为无法替代的单点能力：可以先 Claude-first，但架构必须 provider-neutral。
- 技术壁垒不在单次生成，而在文书老师工作流、档案结构化、版本管理、质量控制和成本控制。
- MVP 的目标是证明真实老师愿意每周使用、持续付费，而不是一开始把企业后台做完。

## 文档目录

1. [产品战略与定位](docs/01-product-strategy.md)
2. [PRD 与核心工作流](docs/02-prd-and-workflows.md)
3. [技术架构方案](docs/03-technical-architecture.md)
4. [数据模型设计](docs/04-data-model.md)
5. [AI Workflow 与 Prompt 设计](docs/05-ai-workflow-and-prompts.md)
6. [合规、支付与运营](docs/06-compliance-payment-operations.md)
7. [MVP 路线图与验证计划](docs/07-roadmap-and-validation.md)
8. [风险评估与开放问题](docs/08-risks-and-open-questions.md)
9. [学生档案字段表](docs/09-student-profile-fields.md)

## 当前开发状态

已创建第一版 Web MVP 骨架：

- 路径：`apps/web`
- 能力：总览页、学生档案字段校对页、脑暴素材录入、本地文件上传、PostgreSQL/Prisma 数据层、DeepSeek 文本简历解析接口
- 未接入：登录、账户权限、PDF/图片 OCR、Dify、文书生成、支付

本地启动：

```bash
cd apps/web
npm install
cp .env.example .env
docker compose up -d postgres
npm run db:migrate
npm run dev
```

真实密钥只写入本地 `.env`，不要提交到 GitHub。`DEEPSEEK_API_KEY` 缺失时，简历解析会降级为本地占位解析。

## 推荐 MVP 范围

MVP 只做五件事：

1. 学生档案上传和结构化
2. 申请目标创建
3. 文书初稿生成
4. 文书版本保存、复制、导出
5. 次数包、用量流水和基础埋点

暂缓：

- 完整企业后台
- 复杂 RBAC
- 自动续费
- CRM 销售流程
- 多模型智能路由
- 面向学生 C 端的开放产品

## 推荐技术路线

```mermaid
flowchart LR
    A[Web 前端] --> B[业务后端 API]
    B --> C[PostgreSQL]
    B --> D[对象存储 R2/OSS/COS]
    B --> E[Redis/Queue]
    B --> F[Dify 或自研 Workflow]
    F --> G[Claude / Gemini / OpenAI / 国内模型]
    B --> H[支付系统]
    B --> I[事件埋点]
```

推荐低成本组合：

- 前端：Cloudflare Pages、Vercel 或 Netlify
- 后端：FastAPI / NestJS / Django
- 数据库：PostgreSQL
- 对象存储：Cloudflare R2 / 阿里云 OSS / 腾讯云 COS
- Workflow：Dify Cloud、自建 Dify，或后期迁成代码化 pipeline
- 支付：早期人工收款 + 后台充值；验证后接微信支付和支付宝

## 关键原则

- 前端不能直接调用 Dify 或模型 API。
- 敏感学生信息不能进入第三方埋点工具。
- 生成前预扣额度，失败后自动退回。
- 每一次生成都要保存输入摘要、输出、模型、成本、耗时和失败原因。
- 文书老师必须有最终编辑权，不应把产品包装成全自动代写。
- 学生材料、生成文书、Prompt、模型响应都属于高敏感数据，要默认按个人信息和商业资料处理。

## 适合的第一批用户

优先找：

- 独立文书老师
- 小型留学工作室
- 熟人介绍的兼职文书老师

暂不优先：

- 大型留学机构总部采购
- 直接面向学生的 C 端用户
- 只想免费试用、不产生真实文书工作的泛 AI 用户
