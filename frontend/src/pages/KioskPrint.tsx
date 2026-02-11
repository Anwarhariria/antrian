import { useQueue } from "@/contexts/QueueContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useMemo } from "react";
import { Printer } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function KioskPrint() {
  const { services, addQueue, getInstitution } = useQueue();
  const [lastTicket, setLastTicket] = useState<{ number: string; service: string } | null>(null);
  const { user } = useAuth();

  const [searchParams] = useSearchParams();
  // Use tenantId from URL, or fallback to authenticated user's tenantId
  const tenantId = searchParams.get("tenantId") || user?.tenant_id || user?.tenant?.id;

  const institution = useMemo(() => getInstitution(tenantId || ""), [getInstitution, tenantId]);
  const activeServices = useMemo(() => services.filter((s) => s.isActive && s.tenantId === tenantId), [services, tenantId]);

  const handleTakeNumber = async (serviceId: string) => {
    try {
      if (!tenantId) return;
      const result = await addQueue(serviceId, tenantId);
      if (result) {
        const service = services.find((s) => s.id === serviceId);
        setLastTicket({ number: result.number, service: service?.name ?? "" });
      }
    } catch (error) {
      console.error("Failed to take number:", error);
    }
  };

  if (!tenantId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="text-center">
          <h1 className="text-xl font-bold text-red-500">Error: Tenant ID Missing</h1>
          <p>Silakan akses URL dengan parameter ?tenantId=...</p>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
    // Optional: Reset after print
    // setTimeout(() => setLastTicket(null), 3000); 
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 selection:bg-blue-100">

      {/* Header if not printing */}
      {!lastTicket && (
        <div className="text-center mb-10 space-y-2">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{institution.name || "Selamat Datang"}</h1>
          <p className="text-lg text-slate-500">Silakan pilih layanan untuk mengambil nomor antrian</p>
        </div>
      )}

      {lastTicket ? (
        <div className="flex flex-col items-center animate-in zoom-in-95 duration-300">
          {/* Ticket View */}
          <div id="print-area" className="bg-white w-80 shadow-2xl rounded-sm overflow-hidden relative">
            {/* Ticket Head */}
            <div className="text-center p-6 border-b-2 border-dashed border-slate-200">
              <h2 className="font-bold text-slate-800 uppercase tracking-wider">{institution.name}</h2>
              <p className="text-xs text-slate-400 mt-1">{new Date().toLocaleString('id-ID')}</p>
            </div>

            {/* Ticket Body */}
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-500 uppercase">Nomor Antrian</p>
              <p className="text-7xl font-bold text-slate-900 tracking-tighter">{lastTicket.number}</p>
              <p className="text-lg font-semibold text-blue-600 mt-2">{lastTicket.service}</p>
            </div>

            {/* Ticket Foot */}
            <div className="text-center p-6 border-t-2 border-dashed border-slate-200 bg-slate-50">
              <p className="text-sm text-slate-500 mb-2">Silakan menunggu panggilan</p>
              <p className="text-xs text-slate-400">Terima Kasih atas kunjungan Anda</p>
            </div>

            {/* Decorative Cutout Circles */}
            <div className="absolute top-[88px] -left-3 w-6 h-6 bg-slate-50 rounded-full" />
            <div className="absolute top-[88px] -right-3 w-6 h-6 bg-slate-50 rounded-full" />
          </div>

          {/* Actions (Hidden when printing) */}
          <div className="mt-8 flex gap-4 print:hidden">
            <Button size="lg" className="h-12 px-8 text-lg gap-2 shadow-xl shadow-blue-200 hover:shadow-blue-300 transition-all bg-blue-600 hover:bg-blue-700" onClick={handlePrint}>
              <Printer className="w-5 h-5" /> Cetak Struk
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 text-lg hover:bg-slate-100" onClick={() => setLastTicket(null)}>
              Ambil Lagi
            </Button>
          </div>

          <style>{`
             @media print {
               body * { visibility: hidden; }
               #print-area, #print-area * { visibility: visible; }
               #print-area { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; margin: 0; }
               @page { size: auto; margin: 0mm; }
             }
           `}</style>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
          {activeServices.map((s) => (
            <button
              key={s.id}
              onClick={() => handleTakeNumber(s.id)}
              className="group relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 text-left flex flex-col justify-between h-48 overflow-hidden"
            >
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors mb-2">{s.name}</h3>
                <p className="text-slate-400 group-hover:text-slate-500 transition-colors">Layanan Antrian</p>
              </div>

              <div className="relative z-10 flex items-end justify-between mt-auto">
                <span className="text-5xl font-bold text-slate-100 group-hover:text-blue-50 transition-colors">{s.prefix}</span>
                <div className="h-10 w-10 bg-slate-50 group-hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300 group-hover:text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </div>
              </div>

              {/* Decorative Gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-50 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
