# 技术架构方案

## 1. 架构目标

系统需要满足：

- 国内老师可稳定访问。
- 后端统一管控 Dify 和模型 API。
- 学生文件和文书安全存储。
- 支持组织、用户、学生、申请目标、文书和用量。
- 早期成本低，后期可平滑迁移。
- 模型供应商可替换。

## 2. 推荐总体架构

```mermaid
flowchart TD
    A[浏览器 Web App] --> B[API Gateway / Backend]
    B --> C[(PostgreSQL)]
    B --> D[(Redis)]
    B --> E[Object Storage]
    B --> F[Workflow Service]
    F --> G[Model Provider Adapter]
    G --> H[Claude]
    G --> I[Gemini/OpenAI]
    G --> J[国内模型]
    B --> K[Payment Provider]
    B --> L[Event Logs]
```

## 3. 前端

候选：

- Next.js
- Nuxt
- React + Vite

推荐：

- 如果团队熟 React：Next.js。
- 如果只做纯前端页面、后端独立：React + Vite 也足够。

部署：

- Cloudflare Pages
- Vercel
- Netlify
- 国内对象存储 + CDN

注意：

- 如果服务主要面向中国大陆，Cloudflare 免费网络在大陆访问质量需要实测。
- 如果使用大陆服务器和大陆 CDN，通常涉及 ICP 备案。
- 前端不能持有 Dify API Key、模型 API Key、支付密钥。

## 4. 后端

候选：

- FastAPI
- NestJS
- Django

推荐：

- 需要快速开发和 AI 任务：FastAPI。
- 团队偏 TypeScript：NestJS。
- 需要内置后台管理：Django。

后端职责：

- 登录鉴权。
- 组织和用户管理。
- 学生档案 CRUD。
- 文件上传签名。
- OCR/解析任务。
- 文书生成任务。
- 额度预扣和退回。
- 调用 Dify 或自研 workflow。
- 保存文书版本。
- 记录 token 和成本。
- 支付回调。
- 埋点入库。

## 5. Workflow 层

### 5.1 继续使用 Dify

优点：

- 快速搭建流程。
- 可视化调试 prompt。
- 适合早期产品验证。

缺点：

- 版本管理、测试、灰度不如代码化 pipeline。
- 复杂业务逻辑仍然要放在后端。
- 自建 Dify 资源消耗不低。

建议：

- MVP 可以用 Dify。
- 前端不要直接调用 Dify。
- 后端把 Dify 当作 workflow engine。
- Dify 的业务输入输出都要经过后端验证和持久化。

### 5.2 后期迁成代码化 Pipeline

当 workflow 稳定后，可以迁成代码：

```mermaid
flowchart LR
    A[学生档案] --> B[素材筛选]
    B --> C[大纲生成]
    C --> D[全文生成]
    D --> E[一致性检查]
    E --> F[格式和字数调整]
    F --> G[保存版本]
```

好处：

- 可测试。
- 可版本控制。
- 可灰度。
- 更容易做成本优化。
- 更容易做模型切换。

## 6. 模型 Provider 抽象

不要在业务代码里写死 Claude。

建议定义统一接口：

```ts
interface ModelProvider {
  generateText(input: GenerateTextInput): Promise<GenerateTextResult>
  estimateCost(input: GenerateTextInput): Promise<CostEstimate>
}
```

字段建议：

- provider: anthropic / openai / gemini / deepseek / qwen / kimi
- model_name
- input_tokens
- output_tokens
- cost_usd
- latency_ms
- request_id
- finish_reason
- error_code

即使 MVP 只接 Claude，也要保留切换出口。

## 7. 数据库

推荐 PostgreSQL。

原因：

- 关系模型适合组织、用户、学生、目标、文书、订单。
- 支持 JSONB，可存结构化学生档案。
- 后期可以加 pgvector 做素材检索。
- 生态成熟，备份和迁移方便。

MVP 可选：

- 自建 PostgreSQL。
- 云数据库。
- Neon/Supabase 等托管服务。

建议：

- 早期如果用 VPS，PostgreSQL 可以先同机部署。
- 必须做每日备份到对象存储。
- Dify 数据库和业务数据库应逻辑隔离，至少不同 database/schema。

## 8. 文件存储

不要把简历、PDF、图片、docx 放数据库。

推荐：

- Cloudflare R2
- 阿里云 OSS
- 腾讯云 COS

存储内容：

- 学生原始材料。
- OCR 原图。
- 导出的 docx/pdf。
- 可能的中间解析文件。

文件表只存：

- bucket
- object_key
- file_name
- mime_type
- size
- checksum
- uploader_id
- student_id

## 9. 队列和异步任务

以下任务应异步执行：

- OCR。
- PDF 文本提取。
- 学生档案结构化。
- 文书生成。
- 导出 docx/pdf。
- 发送通知。

可选方案：

- Node.js：BullMQ + Redis。
- Python：Celery/RQ + Redis。

## 10. 部署方案

### 10.1 最省钱 MVP

- 前端：Cloudflare Pages
- 后端 + Dify + PostgreSQL + Redis：海外 VPS
- 文件：Cloudflare R2
- 备份：每日备份到 R2

适合：

- 验证需求。
- 少量种子用户。

风险：

- 单机故障。
- Dify 和数据库同机时资源竞争。
- 需要自己做备份和监控。

### 10.2 更稳的早期生产

- 前端：Cloudflare Pages/Vercel
- 后端：海外 VPS 1
- Dify：海外 VPS 2
- PostgreSQL：云数据库或独立 VPS
- Redis：同后端或托管
- 文件：R2/OSS/COS

适合：

- 已有付费用户。
- 需要稳定运行。

### 10.3 国内访问优化方案

- 前端和业务 API 放大陆云服务，需要 ICP 备案。
- 模型和 Dify 放海外。
- 注意跨境数据合规。

适合：

- 国内客户规模变大。
- 需要更好的大陆访问速度。

## 11. 安全要求

必须做：

- HTTPS。
- API Key 只存在服务端。
- 密码哈希。
- 组织级数据隔离。
- 文件下载签名 URL。
- 管理员操作审计。
- 生成任务权限校验。
- 支付回调验签。
- 数据库备份。

建议做：

- 敏感字段加密。
- 操作日志。
- 登录风控。
- 异常消耗告警。
- 模型调用失败降级。

## 12. 监控

至少监控：

- 后端错误率。
- 文书生成失败率。
- 平均生成耗时。
- 模型 API 失败率。
- Redis 队列堆积。
- 数据库容量。
- 对象存储容量。
- 单篇平均成本。
- 每日收入和毛利。

