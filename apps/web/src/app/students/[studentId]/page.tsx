import { StudentProfileWorkspace } from "@/components/student-profile-workspace";

type PageProps = {
  params: Promise<{
    studentId: string;
  }>;
};

export default async function StudentPage({ params }: PageProps) {
  const { studentId } = await params;
  return <StudentProfileWorkspace studentId={studentId} />;
}

