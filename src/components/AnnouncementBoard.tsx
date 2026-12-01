import prisma from "@/lib/prisma";
import { Bell, Trophy, AlertCircle, Calendar } from "lucide-react";
import { format, addHours } from "date-fns";
import { id } from "date-fns/locale";
import { sanitizeAnnouncementHtml } from "@/lib/sanitize";


export default async function AnnouncementBoard() {
  // Fetch latest 3 announcements
  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  // Top students statistic: Urutkan dari jumlah Hadir terbanyak ke terkecil (descending)
  const allStudents = await prisma.student.findMany({
    select: {
      id: true,
      name: true,
      studentCode: true,
      _count: {
        select: {
          attendances: {
            where: { status: "Hadir" },
          },
        },
      },
    },
  });

  const topStudents = allStudents
    .filter((student) => student._count.attendances > 0)
    .sort((a, b) => {
      // 1. Urutkan berdasarkan jumlah Hadir terbesar ke terkecil (descending)
      if (b._count.attendances !== a._count.attendances) {
        return b._count.attendances - a._count.attendances;
      }
      // 2. Jika sama-sama rajin, urutkan nama secara alfabetis A-Z
      return a.name.localeCompare(b.name, "id");
    })
    .slice(0, 3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full min-w-0">
      {/* Pengumuman Terkini */}
      <div className="card-soft p-4 sm:p-6 lg:col-span-2 flex flex-col gap-4 min-w-0">
        <h2 className="text-lg sm:text-xl font-bold text-text-header flex items-center gap-2 mb-1 sm:mb-2">
          <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 shrink-0" />
          <span>Papan Pengumuman</span>
        </h2>
        
        {announcements.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-text-body bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <AlertCircle className="w-8 h-8 mb-2 text-gray-400" />
            <p>Belum ada pengumuman saat ini.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 min-w-0">
            {announcements.map((ann) => (
              <div key={ann.id} className="p-4 sm:p-5 rounded-xl bg-blue-50/40 border border-blue-100 hover:shadow-md transition-shadow min-w-0">
                <h3 className="font-bold text-gray-900 mb-2 break-words">{ann.title}</h3>
                
                <div 
                  className="prose prose-sm prose-blue max-w-none text-gray-700 leading-relaxed break-words overflow-hidden [&_img]:max-w-full [&_img]:h-auto [&_pre]:overflow-x-auto [&_table]:block [&_table]:overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: sanitizeAnnouncementHtml(ann.content) }}
                />
                
                <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-blue-100/50 text-[11px] text-gray-500 font-medium">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Diunggah pada {format(addHours(ann.createdAt, 7), "dd MMMM yyyy, HH:mm", { locale: id })} WIB</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Statistik Absensi */}
      <div className="card-soft p-4 sm:p-6 flex flex-col gap-4 bg-gradient-to-b from-white to-indigo-50/30 min-w-0">
        <h2 className="text-lg sm:text-xl font-bold text-text-header flex items-center gap-2 mb-1 sm:mb-2">
          <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 shrink-0" />
          <span>Siswa Terajin</span>
        </h2>
        
        {topStudents.length === 0 ? (
          <div className="text-sm text-center text-gray-500 py-6">
            Data kehadiran belum tersedia.
          </div>
        ) : (
          <div className="flex flex-col gap-3 min-w-0">
            {topStudents.map((student, index) => (
              <div key={student.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white shadow-sm border border-gray-100 min-w-0">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                    index === 0 ? 'bg-yellow-100 text-yellow-700' :
                    index === 1 ? 'bg-gray-100 text-gray-600' :
                    'bg-orange-50 text-orange-600'
                  }`}>
                    #{index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-gray-800 truncate">{student.name}</p>
                    <p className="text-xs text-gray-500 truncate">{student.studentCode}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-primary">{student._count.attendances}</p>
                  <p className="text-[10px] uppercase text-gray-400">Hadir</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
