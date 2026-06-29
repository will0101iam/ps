import { ModulePlaceholder } from "@/components/module-placeholder";

export default function SettingsPage() {
  return (
    <ModulePlaceholder
      active="settings"
      title="设置"
      description="这里会放团队、模型、解析服务、存储和权限等配置项。当前先建立统一 shell 下的设置入口。"
      nextSteps={[
        "配置简历解析服务",
        "配置文书生成模型",
        "配置团队成员和权限",
      ]}
    />
  );
}
