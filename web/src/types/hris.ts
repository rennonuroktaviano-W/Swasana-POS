export type PayType = "bulanan" | "harian";
export type LeaveType = "cuti" | "izin" | "sakit";
export type LeaveStatus = "menunggu" | "disetujui" | "ditolak";

export type Employee = {
  id: string;
  code: string;
  name: string;
  phone: string;
  position: string;
  payType: PayType;
  payAmount: number;
  leaveQuota: number;
  joinedOn: string;
  active: boolean;
};

export type EmployeeInput = Omit<Employee, "id" | "code" | "active">;

/** Jam memakai bentuk HH:MM. Jam selesai lebih awal berarti lewat tengah malam. */
export type Shift = { name: string; start: string; end: string };

export type Schedule = Shift & { employeeId: string; day: string };

export type Attendance = {
  id: string;
  day: string;
  clockIn: string;
  clockOut: string | null;
  lateMinutes: number;
  inDistance: number | null;
  outDistance: number | null;
  corrected: boolean;
};

export type AttendanceRow = {
  employeeId: string;
  name: string;
  position: string;
  shift: Shift | null;
  attendance: (Attendance & { photos: ("masuk" | "pulang")[] }) | null;
  leave: LeaveType | null;
};

export type Leave = {
  id: string;
  type: LeaveType;
  startDay: string;
  endDay: string;
  reason: string;
  status: LeaveStatus;
  note: string;
  createdAt: string;
};

export type LeaveRow = Leave & { name: string; position: string };

export type Payslip = {
  id: string;
  month: string;
  payType: PayType;
  payAmount: number;
  daysPresent: number;
  lateMinutes: number;
  base: number;
  lateDeduction: number;
  bonus: number;
  deduction: number;
  note: string;
  total: number;
  paidAt: string | null;
};

export type PayrollRow = Payslip & {
  employeeId: string;
  name: string;
  position: string;
  /** Hari terjadwal yang sudah lewat tanpa absen dan tanpa izin. */
  absentDays: number;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};

export type HrisSettings = {
  latitude: number | null;
  longitude: number | null;
  radius: number;
  lateTolerance: number;
  lateFee: number;
  shifts: Shift[];
};

export type RevenueReport = {
  revenue: number;
  transactions: number;
  previousRevenue: number;
  days: { day: string; revenue: number; transactions: number }[];
  hours: { hour: number; transactions: number }[];
  methods: { method: string; revenue: number; transactions: number }[];
  items: { name: string; qty: number; revenue: number }[];
  team: {
    employees: number;
    present: number;
    scheduled: number;
    pendingLeave: number;
  };
};
