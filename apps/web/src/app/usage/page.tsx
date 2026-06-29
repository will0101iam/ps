import { ModulePlaceholder } from "@/components/module-placeholder";

export default function UsagePage() {
  return (
    <ModulePlaceholder
      active="usage"
      title="用量"
      description="这里用于展示解析、生成、导出等能力的使用情况。当前先保留模块入口，避免左侧导航点击后没有反馈。"
      nextSteps={[
        "统计学生档案数量和来源文件数量",
        "接入文书生成调用次数",
        "展示团队级用量和成本概览",
      ]}
    />
  );
}
