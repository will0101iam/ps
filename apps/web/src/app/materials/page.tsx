import { ModulePlaceholder } from "@/components/module-placeholder";

export default function MaterialsPage() {
  return (
    <ModulePlaceholder
      active="students"
      title="素材库"
      description="统一管理简历、脑暴、成绩单、写作样例等来源材料。当前版本先在学生详情页内上传，后续会在这里做跨学生检索和归档。"
      nextSteps={[
        "汇总全部学生来源文件",
        "按材料类型、学生和处理状态筛选",
        "补充 OCR 和解析结果预览",
      ]}
    />
  );
}
