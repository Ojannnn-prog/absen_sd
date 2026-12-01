import { redirect } from "next/navigation";
import { getRaportCenterData } from "@/app/actions/raportActions";
import RaportCenterClient from "@/components/RaportCenterClient";

export const dynamic = "force-dynamic";

export default async function TeacherRaportPage() {
  const data = await getRaportCenterData();
  if (!data || data.viewerRole !== "teacher") {
    redirect("/login");
  }

  return (
    <div className="animate-in fade-in duration-500 min-h-screen bg-gray-50/40 pb-12">
      <RaportCenterClient initialData={data} />
    </div>
  );
}
