# Web MVP

这是留学申请文书 AI SaaS 的第一版 Web MVP 骨架。

## 当前能力

- 总览首页
- 学生档案字段校对页
- 简历原文粘贴
- PostgreSQL + Prisma 数据层
- 简历文本 DeepSeek 结构化解析 API
- 本地文件上传
- 脑暴素材录入
- 结构化 JSON 预览

## 暂未接入

- 登录和组织权限
- PDF/图片 OCR
- Dify
- 文书生成
- 支付

## 本地启动

```bash
npm install
cp .env.example .env
docker compose up -d postgres
npm run db:migrate
npm run dev
```

默认端口是 `3000`。如果本机端口被占用，Next.js 会自动使用下一个可用端口。

## 检查

```bash
npm run db:generate
npm run lint
npm run build
```

## 环境变量

- `DATABASE_URL`：PostgreSQL 连接串，本地默认见 `.env.example`
- `DEEPSEEK_API_KEY`：DeepSeek 官方 API key，只写本地 `.env`
- `DEEPSEEK_MODEL`：默认 `deepseek-v4-flash`

