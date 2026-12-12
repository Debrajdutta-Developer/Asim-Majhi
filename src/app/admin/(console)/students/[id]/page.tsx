import { StudentProfile } from "@/components/admin/student-profile";

export const metadata = {
  title: "Student — Majhi Console",
};

export default async function StudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudentProfile id={Number(id)} />;
}
