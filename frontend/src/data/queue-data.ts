// Types
export interface Service {
  id: string;
  tenantId: string;
  name: string;
  prefix: string;
  digitCount: number;
  isActive: boolean;
}

export interface Counter {
  id: string;
  tenantId: string;
  name: string;
  serviceId: string;
  isActive: boolean;
  isOpen: boolean;
}

export type QueueStatus = "waiting" | "called" | "completed" | "skipped";

export interface QueueItem {
  id: string;
  tenantId: string;
  number: string;
  serviceId: string;
  counterId: string | null;
  status: QueueStatus;
  createdAt: string;
  calledAt: string | null;
}

export interface InstitutionInfo {
  tenantId: string;
  name: string;
  address: string;
  phone: string;
  logo: string;
}

// Dummy Data
export const initialServices: Service[] = [
  { id: "s1", tenantId: "tenant-rs-sehat", name: "Poli Umum", prefix: "A", digitCount: 3, isActive: true },
  { id: "s2", tenantId: "tenant-rs-sehat", name: "Poli Gigi", prefix: "B", digitCount: 3, isActive: true },
  { id: "s3", tenantId: "tenant-rs-sehat", name: "Laboratorium", prefix: "C", digitCount: 3, isActive: true },
  { id: "s4", tenantId: "tenant-rs-sehat", name: "Farmasi", prefix: "D", digitCount: 3, isActive: false },
  // Bank Tenant Data
  { id: "s5", tenantId: "tenant-bank-jaya", name: "Teller", prefix: "A", digitCount: 3, isActive: true },
  { id: "s6", tenantId: "tenant-bank-jaya", name: "Customer Service", prefix: "B", digitCount: 3, isActive: true },
];

export const initialCounters: Counter[] = [
  { id: "c1", tenantId: "tenant-rs-sehat", name: "Ruang 1", serviceId: "s1", isActive: true, isOpen: true },
  { id: "c2", tenantId: "tenant-rs-sehat", name: "Ruang 2", serviceId: "s2", isActive: true, isOpen: false },
  { id: "c3", tenantId: "tenant-rs-sehat", name: "Ruang 3", serviceId: "s3", isActive: true, isOpen: true },
  { id: "c4", tenantId: "tenant-rs-sehat", name: "Ruang 4", serviceId: "s1", isActive: false, isOpen: false },
  // Bank Tenant Counters
  { id: "c5", tenantId: "tenant-bank-jaya", name: "Teller 1", serviceId: "s5", isActive: true, isOpen: true },
  { id: "c6", tenantId: "tenant-bank-jaya", name: "CS 1", serviceId: "s6", isActive: true, isOpen: true },
];

export const initialQueues: QueueItem[] = [
  // RS Sehat
  { id: "q1", tenantId: "tenant-rs-sehat", number: "A001", serviceId: "s1", counterId: "c1", status: "called", createdAt: "2026-02-08T08:00:00", calledAt: "2026-02-08T08:05:00" },
  { id: "q2", tenantId: "tenant-rs-sehat", number: "A002", serviceId: "s1", counterId: null, status: "waiting", createdAt: "2026-02-08T08:01:00", calledAt: null },
  { id: "q3", tenantId: "tenant-rs-sehat", number: "A003", serviceId: "s1", counterId: null, status: "waiting", createdAt: "2026-02-08T08:02:00", calledAt: null },
  { id: "q4", tenantId: "tenant-rs-sehat", number: "B001", serviceId: "s2", counterId: null, status: "waiting", createdAt: "2026-02-08T08:03:00", calledAt: null },
  { id: "q5", tenantId: "tenant-rs-sehat", number: "B002", serviceId: "s2", counterId: null, status: "waiting", createdAt: "2026-02-08T08:04:00", calledAt: null },
  { id: "q6", tenantId: "tenant-rs-sehat", number: "C001", serviceId: "s3", counterId: "c3", status: "completed", createdAt: "2026-02-08T07:50:00", calledAt: "2026-02-08T07:55:00" },
  { id: "q7", tenantId: "tenant-rs-sehat", number: "C002", serviceId: "s3", counterId: null, status: "waiting", createdAt: "2026-02-08T08:05:00", calledAt: null },
  { id: "q8", tenantId: "tenant-rs-sehat", number: "A004", serviceId: "s1", counterId: null, status: "skipped", createdAt: "2026-02-08T07:45:00", calledAt: null },
  // Bank Jaya
  { id: "q9", tenantId: "tenant-bank-jaya", number: "A001", serviceId: "s5", counterId: "c5", status: "waiting", createdAt: "2026-02-08T09:00:00", calledAt: null },
];

export const initialInstitution: InstitutionInfo[] = [
  {
    tenantId: "tenant-rs-sehat",
    name: "Rumah Sakit Umum Daerah",
    address: "Jl. Kesehatan No. 1, Jakarta",
    phone: "(021) 123-4567",
    logo: "",
  },
  {
    tenantId: "tenant-bank-jaya",
    name: "Bank Jaya Abadi",
    address: "Jl. Keuangan No. 88, Jakarta",
    phone: "(021) 999-8888",
    logo: "",
  }
];

// Helpers
export function getServiceName(services: Service[], serviceId: string): string {
  return services.find((s) => s.id === serviceId)?.name ?? "—";
}

export function getCounterName(counters: Counter[], counterId: string | null): string {
  if (!counterId) return "—";
  return counters.find((c) => c.id === counterId)?.name ?? "—";
}

export function generateQueueNumber(prefix: string, digitCount: number, currentMax: number): string {
  const next = currentMax + 1;
  return `${prefix}${String(next).padStart(digitCount, "0")}`;
}
