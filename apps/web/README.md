# Web MVP

这是留学申请文书 AI SaaS 的第一版 Web MVP 骨架。

## 当前能力

- 学生档案字段校对页
- 简历原文粘贴
- 简历解析占位 API
- 脑暴素材录入
- 结构化 JSON 预览

## 暂未接入

- 数据库
- 登录和组织权限
- 文件上传
- OCR
- Dify
- Claude
- 支付

## 本地启动

```bash
npm install
npm run dev
```

默认端口是 `3000`。如果本机端口被占用，Next.js 会自动使用下一个可用端口。

## 检查

```bash
npm run lint
npm run build
```

