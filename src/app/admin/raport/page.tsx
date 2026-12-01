import { redirect } from "next/navigation";
import { getRaportCenterData } from "@/app/actions/raportActions";
import RaportCenterClient from "@/components/RaportCenterClient";

export const dynamic = "force-dynamic";

export default async function AdminRaportPage() {
  const data = await getRaportCenterData("ALL");
  if (!data || data.viewerRole !== "admin") {
    redirect("/login");
  }

  return (
    <div className="animate-in fade-in duration-500 min-h-screen bg-gray-50/40 pb-12">
      <RaportCenterClient initialData={data} />
    </div>
  );
}
