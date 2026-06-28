export type ApplicationLevel = "undergraduate" | "master" | "";

export type ApplicationTrack =
  | "us_undergrad"
  | "uk_undergrad"
  | "us_master"
  | "commonwealth_master"
  | "";

export type BasicInfo = {
  chinese_name: string;
  english_name: string;
  email: string;
  phone: string;
  current_school: string;
  current_college: string;
  current_major: string;
  current_grade: string;
  expected_graduation_date: string;
  application_level: ApplicationLevel;
  application_track: ApplicationTrack;
  target_entry_year: string;
};

export type Education = {
  school_name: string;
  degree_level: string;
  college: string;
  major: string;
  minor: string;
  start_date: string;
  end_date: string;
  gpa: string;
  gpa_scale: string;
  ranking: string;
  relevant_courses: string;
  extra_detail: string;
};

export type TestScore = {
  test_type: string;
  total_score: string;
  sub_scores: string;
  test_date: string;
  note: string;
};

export type ResearchExperience = {
  title: string;
  organization: string;
  role: string;
  start_date: string;
  end_date: string;
  detail: string;
};

export type ProjectExperience = {
  title: string;
  project_type: string;
  role: string;
  start_date: string;
  end_date: string;
  detail: string;
};

export type InternshipWorkExperience = {
  company_or_organization: string;
  department: string;
  position: string;
  location: string;
  start_date: string;
  end_date: string;
  detail: string;
};

export type Activity = {
  title: string;
  organization: string;
  activity_type: string;
  role: string;
  start_date: string;
  end_date: string;
  detail: string;
};

export type Award = {
  title: string;
  issuer: string;
  level: string;
  date: string;
  detail: string;
};

export type PublicationOrWork = {
  title: string;
  work_type: string;
  role: string;
  platform: string;
  status: string;
  date: string;
  detail: string;
};

export type ResumeProfile = {
  basic_info: BasicInfo;
  education: Education[];
  test_scores: TestScore[];
  research_experiences: ResearchExperience[];
  project_experiences: ProjectExperience[];
  internship_work_experiences: InternshipWorkExperience[];
  activities: Activity[];
  awards: Award[];
  publications_and_works: PublicationOrWork[];
  skills_detail: string;
};

export type BrainstormProfile = {
  raw_text: string;
  source_files: string[];
};

export type StudentProfile = {
  resume: ResumeProfile;
  brainstorm: BrainstormProfile;
};

export const emptyBasicInfo: BasicInfo = {
  chinese_name: "",
  english_name: "",
  email: "",
  phone: "",
  current_school: "",
  current_college: "",
  current_major: "",
  current_grade: "",
  expected_graduation_date: "",
  application_level: "",
  application_track: "",
  target_entry_year: "",
};

export const emptyEducation: Education = {
  school_name: "",
  degree_level: "",
  college: "",
  major: "",
  minor: "",
  start_date: "",
  end_date: "",
  gpa: "",
  gpa_scale: "",
  ranking: "",
  relevant_courses: "",
  extra_detail: "",
};

export const emptyTestScore: TestScore = {
  test_type: "",
  total_score: "",
  sub_scores: "",
  test_date: "",
  note: "",
};

export const emptyResearchExperience: ResearchExperience = {
  title: "",
  organization: "",
  role: "",
  start_date: "",
  end_date: "",
  detail: "",
};

export const emptyProjectExperience: ProjectExperience = {
  title: "",
  project_type: "",
  role: "",
  start_date: "",
  end_date: "",
  detail: "",
};

export const emptyInternshipWorkExperience: InternshipWorkExperience = {
  company_or_organization: "",
  department: "",
  position: "",
  location: "",
  start_date: "",
  end_date: "",
  detail: "",
};

export const emptyActivity: Activity = {
  title: "",
  organization: "",
  activity_type: "",
  role: "",
  start_date: "",
  end_date: "",
  detail: "",
};

export const emptyAward: Award = {
  title: "",
  issuer: "",
  level: "",
  date: "",
  detail: "",
};

export const emptyPublicationOrWork: PublicationOrWork = {
  title: "",
  work_type: "",
  role: "",
  platform: "",
  status: "",
  date: "",
  detail: "",
};

export const emptyStudentProfile: StudentProfile = {
  resume: {
    basic_info: emptyBasicInfo,
    education: [],
    test_scores: [],
    research_experiences: [],
    project_experiences: [],
    internship_work_experiences: [],
    activities: [],
    awards: [],
    publications_and_works: [],
    skills_detail: "",
  },
  brainstorm: {
    raw_text: "",
    source_files: [],
  },
};

export type FieldDefinition<T> = {
  key: keyof T;
  label: string;
  placeholder?: string;
  multiline?: boolean;
};

export const basicInfoFields: FieldDefinition<BasicInfo>[] = [
  { key: "chinese_name", label: "中文名" },
  { key: "english_name", label: "英文名" },
  { key: "email", label: "邮箱" },
  { key: "phone", label: "手机号" },
  { key: "current_school", label: "当前学校" },
  { key: "current_college", label: "当前学院/院系" },
  { key: "current_major", label: "当前专业" },
  { key: "current_grade", label: "当前年级" },
  { key: "expected_graduation_date", label: "预计毕业时间" },
  { key: "application_level", label: "申请阶段" },
  { key: "application_track", label: "申请方向" },
  { key: "target_entry_year", label: "目标入学年份" },
];

export const educationFields: FieldDefinition<Education>[] = [
  { key: "school_name", label: "学校名称" },
  { key: "degree_level", label: "学位/学历阶段" },
  { key: "college", label: "学院/院系" },
  { key: "major", label: "专业" },
  { key: "minor", label: "辅修" },
  { key: "start_date", label: "入学时间" },
  { key: "end_date", label: "毕业时间" },
  { key: "gpa", label: "GPA" },
  { key: "gpa_scale", label: "GPA 满分制" },
  { key: "ranking", label: "排名/百分比" },
  { key: "relevant_courses", label: "核心课程/相关课程", multiline: true },
  { key: "extra_detail", label: "交换/暑校/荣誉项目等", multiline: true },
];

export const testScoreFields: FieldDefinition<TestScore>[] = [
  { key: "test_type", label: "考试类型" },
  { key: "total_score", label: "总分/等级" },
  { key: "sub_scores", label: "单项成绩", multiline: true },
  { key: "test_date", label: "考试日期" },
  { key: "note", label: "备注", multiline: true },
];

export const researchFields: FieldDefinition<ResearchExperience>[] = [
  { key: "title", label: "项目/课题名称" },
  { key: "organization", label: "所属机构/实验室/导师" },
  { key: "role", label: "角色" },
  { key: "start_date", label: "开始时间" },
  { key: "end_date", label: "结束时间" },
  { key: "detail", label: "详情", multiline: true },
];

export const projectFields: FieldDefinition<ProjectExperience>[] = [
  { key: "title", label: "项目名称" },
  { key: "project_type", label: "项目类型" },
  { key: "role", label: "角色" },
  { key: "start_date", label: "开始时间" },
  { key: "end_date", label: "结束时间" },
  { key: "detail", label: "详情", multiline: true },
];

export const internshipFields: FieldDefinition<InternshipWorkExperience>[] = [
  { key: "company_or_organization", label: "公司/机构名称" },
  { key: "department", label: "部门" },
  { key: "position", label: "岗位名称" },
  { key: "location", label: "地点" },
  { key: "start_date", label: "开始时间" },
  { key: "end_date", label: "结束时间" },
  { key: "detail", label: "详情", multiline: true },
];

export const activityFields: FieldDefinition<Activity>[] = [
  { key: "title", label: "活动名称" },
  { key: "organization", label: "组织/机构名称" },
  { key: "activity_type", label: "活动类型" },
  { key: "role", label: "角色" },
  { key: "start_date", label: "开始时间" },
  { key: "end_date", label: "结束时间" },
  { key: "detail", label: "详情", multiline: true },
];

export const awardFields: FieldDefinition<Award>[] = [
  { key: "title", label: "奖项/竞赛名称" },
  { key: "issuer", label: "颁发机构/主办方" },
  { key: "level", label: "获奖等级" },
  { key: "date", label: "获奖时间" },
  { key: "detail", label: "详情", multiline: true },
];

export const publicationFields: FieldDefinition<PublicationOrWork>[] = [
  { key: "title", label: "标题" },
  { key: "work_type", label: "类型" },
  { key: "role", label: "作者/个人角色" },
  { key: "platform", label: "发布平台/期刊/会议" },
  { key: "status", label: "状态" },
  { key: "date", label: "时间" },
  { key: "detail", label: "详情", multiline: true },
];

export function createEmptyStudentProfile(): StudentProfile {
  return structuredClone(emptyStudentProfile);
}

export function mergeResumeProfile(
  current: StudentProfile,
  extracted: Partial<ResumeProfile>,
): StudentProfile {
  return {
    ...current,
    resume: {
      ...current.resume,
      ...extracted,
      basic_info: {
        ...current.resume.basic_info,
        ...extracted.basic_info,
      },
    },
  };
}

