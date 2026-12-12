import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { user } from "@/lib/auth-schema";
import {
  admissionInquiries,
  adminUsers,
  feePayments,
  guardians,
  students,
} from "@/lib/schema";

type StudentSeed = {
  fullName: string;
  classLevel: string;
  streamOrSubjects: string;
  admissionDate: string;
  monthlyFeeAmount: number;
  status?: "Active" | "Inactive";
  photoUrl?: string;
  sessionYear?: string;
  guardian: {
    primaryGuardianName: string;
    relation: string;
    phone: string;
    alternatePhone?: string;
    email?: string;
    residentialAddress: string;
    occupationOrNotes?: string;
  };
  payments: {
    month: number;
    year: number;
    status: "Paid" | "Partial" | "Pending";
    amountPaid?: number;
    paymentDate?: string;
    paymentMode?: "Cash" | "UPI" | "Bank Transfer" | "Card";
    receiptNumber?: string;
    remarks?: string;
  }[];
};

const STUDENTS: StudentSeed[] = [
  {
    fullName: "Aarav Sengupta",
    classLevel: "Class XII",
    streamOrSubjects: "Humanities — Bengali, History, Political Science",
    admissionDate: "2023-06-12",
    monthlyFeeAmount: 6500,
    photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
    guardian: {
      primaryGuardianName: "Sourav Sengupta",
      relation: "Father",
      phone: "9832014471",
      alternatePhone: "9832014472",
      email: "sourav.sengupta@example.in",
      residentialAddress: "12, Nilganj Road, Kotulpur, Hooghly, West Bengal 712503",
      occupationOrNotes: "Senior partner, trading house",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 6500, paymentDate: "2026-06-08", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0412" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 6500, paymentDate: "2026-07-07", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0488" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 6500, paymentDate: "2026-08-09", paymentMode: "UPI", receiptNumber: "MI-26-0531" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 6500, paymentDate: "2026-09-06", paymentMode: "UPI", receiptNumber: "MI-26-0577" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 6500, paymentDate: "2026-10-06", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0619" },
      { month: 11, year: 2026, status: "Partial", amountPaid: 3500, paymentDate: "2026-11-11", paymentMode: "Cash", receiptNumber: "MI-26-0664", remarks: "Balance due after mid-term" },
      { month: 12, year: 2026, status: "Pending", remarks: "Awaiting December payment" },
    ],
  },
  {
    fullName: "Ishani Mukherjee",
    classLevel: "Class XI",
    streamOrSubjects: "Humanities — Geography, Philosophy, Bengali",
    admissionDate: "2024-04-02",
    monthlyFeeAmount: 6200,
    photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
    guardian: {
      primaryGuardianName: "Madhurima Mukherjee",
      relation: "Mother",
      phone: "9831107742",
      email: "madhurima.m@example.in",
      residentialAddress: "48, College Street, Bansberia, Hooghly, West Bengal 712503",
      occupationOrNotes: "Civil service aspirant",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 6200, paymentDate: "2026-06-10", paymentMode: "UPI", receiptNumber: "MI-26-0413" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 6200, paymentDate: "2026-07-05", paymentMode: "UPI", receiptNumber: "MI-26-0490" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 6200, paymentDate: "2026-08-04", paymentMode: "Card", receiptNumber: "MI-26-0533" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 6200, paymentDate: "2026-09-05", paymentMode: "UPI", receiptNumber: "MI-26-0579" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 6200, paymentDate: "2026-10-07", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0621" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 6200, paymentDate: "2026-11-05", paymentMode: "UPI", receiptNumber: "MI-26-0666" },
      { month: 12, year: 2026, status: "Partial", amountPaid: 2000, paymentDate: "2026-12-03", paymentMode: "Cash", receiptNumber: "MI-26-0702", remarks: "Part payment received" },
    ],
  },
  {
    fullName: "Rehan Chowdhury",
    classLevel: "Class X",
    streamOrSubjects: "Secondary Arts — Bengali, History, Geography",
    admissionDate: "2022-07-01",
    monthlyFeeAmount: 5400,
    photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop",
    guardian: {
      primaryGuardianName: "Tanvir Chowdhury",
      relation: "Father",
      phone: "9007712348",
      alternatePhone: "9007712349",
      email: "tanvir.c@example.in",
      residentialAddress: "9, Station Road, Dankura, Hooghly, West Bengal 712503",
      occupationOrNotes: "Export business",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 5400, paymentDate: "2026-06-12", paymentMode: "Cash", receiptNumber: "MI-26-0414" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 5400, paymentDate: "2026-07-09", paymentMode: "Cash", receiptNumber: "MI-26-0491" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 5400, paymentDate: "2026-08-11", paymentMode: "Cash", receiptNumber: "MI-26-0534" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 5400, paymentDate: "2026-09-10", paymentMode: "Cash", receiptNumber: "MI-26-0580" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 5400, paymentDate: "2026-10-10", paymentMode: "Cash", receiptNumber: "MI-26-0622" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 5400, paymentDate: "2026-11-10", paymentMode: "Cash", receiptNumber: "MI-26-0667" },
      { month: 12, year: 2026, status: "Pending", remarks: "Reminder sent" },
    ],
  },
  {
    fullName: "Ananya Bose",
    classLevel: "Class IX",
    streamOrSubjects: "Secondary Arts — Political Science, History, Bengali",
    admissionDate: "2023-06-20",
    monthlyFeeAmount: 5200,
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop",
    guardian: {
      primaryGuardianName: "Kalyani Bose",
      relation: "Mother",
      phone: "9836675510",
      email: "kalyani.bose@example.in",
      residentialAddress: "22, Vivekananda Park, Tarakeswar, Hooghly, West Bengal 712503",
      occupationOrNotes: "Teacher",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 5200, paymentDate: "2026-06-05", paymentMode: "UPI", receiptNumber: "MI-26-0415" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 5200, paymentDate: "2026-07-04", paymentMode: "UPI", receiptNumber: "MI-26-0492" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 5200, paymentDate: "2026-08-06", paymentMode: "UPI", receiptNumber: "MI-26-0535" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 5200, paymentDate: "2026-09-03", paymentMode: "UPI", receiptNumber: "MI-26-0581" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 5200, paymentDate: "2026-10-08", paymentMode: "UPI", receiptNumber: "MI-26-0623" },
      { month: 11, year: 2026, status: "Partial", amountPaid: 2200, paymentDate: "2026-11-14", paymentMode: "Cash", receiptNumber: "MI-26-0668", remarks: "Guardian requested instalment" },
      { month: 12, year: 2026, status: "Pending" },
    ],
  },
  {
    fullName: "Debarghya Roy",
    classLevel: "Class VIII",
    streamOrSubjects: "Middle Arts — Bengali, Geography, History",
    admissionDate: "2024-04-15",
    monthlyFeeAmount: 4600,
    photoUrl: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&h=400&fit=crop",
    guardian: {
      primaryGuardianName: "Priyanka Roy",
      relation: "Mother",
      phone: "9832100987",
      alternatePhone: "9832100988",
      email: "priyanka.roy@example.in",
      residentialAddress: "5, Netaji Subhas Road, Hooghly, West Bengal 712103",
      occupationOrNotes: "Doctor",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 4600, paymentDate: "2026-06-11", paymentMode: "Card", receiptNumber: "MI-26-0416" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 4600, paymentDate: "2026-07-10", paymentMode: "Card", receiptNumber: "MI-26-0493" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 4600, paymentDate: "2026-08-08", paymentMode: "Card", receiptNumber: "MI-26-0536" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 4600, paymentDate: "2026-09-12", paymentMode: "Card", receiptNumber: "MI-26-0582" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 4600, paymentDate: "2026-10-11", paymentMode: "Card", receiptNumber: "MI-26-0624" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 4600, paymentDate: "2026-11-09", paymentMode: "Card", receiptNumber: "MI-26-0669" },
      { month: 12, year: 2026, status: "Partial", amountPaid: 4600, paymentDate: "2026-12-06", paymentMode: "Card", receiptNumber: "MI-26-0703", remarks: "One month advance for January" },
    ],
  },
  {
    fullName: "Sohini Dasgupta",
    classLevel: "Class VII",
    streamOrSubjects: "Middle Arts — Bengali, History, Philosophy",
    admissionDate: "2024-06-09",
    monthlyFeeAmount: 4200,
    guardian: {
      primaryGuardianName: "Arindam Dasgupta",
      relation: "Father",
      phone: "9830099211",
      email: "arindam.d@example.in",
      residentialAddress: "77, Rashbehari Avenue, Serampore, Hooghly, West Bengal 712210",
      occupationOrNotes: "Chartered accountant",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 4200, paymentDate: "2026-06-06", paymentMode: "UPI", receiptNumber: "MI-26-0417" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 4200, paymentDate: "2026-07-06", paymentMode: "UPI", receiptNumber: "MI-26-0494" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 4200, paymentDate: "2026-08-05", paymentMode: "UPI", receiptNumber: "MI-26-0537" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 4200, paymentDate: "2026-09-08", paymentMode: "UPI", receiptNumber: "MI-26-0583" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 4200, paymentDate: "2026-10-05", paymentMode: "UPI", receiptNumber: "MI-26-0625" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 4200, paymentDate: "2026-11-07", paymentMode: "UPI", receiptNumber: "MI-26-0670" },
      { month: 12, year: 2026, status: "Pending" },
    ],
  },
  {
    fullName: "Aditya Banerjee",
    classLevel: "Class VI",
    streamOrSubjects: "Junior Arts — Bengali, Geography, History",
    admissionDate: "2025-04-05",
    monthlyFeeAmount: 3800,
    guardian: {
      primaryGuardianName: "Sharmila Banerjee",
      relation: "Mother",
      phone: "9830099110",
      email: "sharmila.b@example.in",
      residentialAddress: "3, Gurusaday Road, Dum Dum, North 24 Parganas, West Bengal 700028",
      occupationOrNotes: "Homemaker",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 3800, paymentDate: "2026-06-13", paymentMode: "Cash", receiptNumber: "MI-26-0418" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 3800, paymentDate: "2026-07-12", paymentMode: "Cash", receiptNumber: "MI-26-0495" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 3800, paymentDate: "2026-08-13", paymentMode: "Cash", receiptNumber: "MI-26-0538" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 3800, paymentDate: "2026-09-09", paymentMode: "Cash", receiptNumber: "MI-26-0584" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 3800, paymentDate: "2026-10-13", paymentMode: "Cash", receiptNumber: "MI-26-0626" },
      { month: 11, year: 2026, status: "Pending" },
    ],
  },
  {
    fullName: "Meghna Dutta",
    classLevel: "Class V",
    streamOrSubjects: "Junior Arts — Bengali, Moral Science, History",
    admissionDate: "2025-06-18",
    monthlyFeeAmount: 3400,
    guardian: {
      primaryGuardianName: "Sabyasachi Dutta",
      relation: "Father",
      phone: "9007788990",
      alternatePhone: "9007788991",
      residentialAddress: "18, Babughat Road, Bansberia, Hooghly, West Bengal 712503",
      occupationOrNotes: "School administrator",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 3400, paymentDate: "2026-06-14", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0419" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 3400, paymentDate: "2026-07-14", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0496" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 3400, paymentDate: "2026-08-14", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0539" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 3400, paymentDate: "2026-09-13", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0585" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 3400, paymentDate: "2026-10-14", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0627" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 3400, paymentDate: "2026-11-13", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0671" },
      { month: 12, year: 2026, status: "Pending" },
    ],
  },
  {
    fullName: "Rohan Saha",
    classLevel: "Class XII",
    streamOrSubjects: "Humanities — Philosophy, Political Science, History",
    admissionDate: "2023-06-05",
    monthlyFeeAmount: 6800,
    status: "Inactive",
    guardian: {
      primaryGuardianName: "Sneha Saha",
      relation: "Mother",
      phone: "9830088776",
      email: "sneha.saha@example.in",
      residentialAddress: "41, Deshpran Sasmal Road, Howrah, West Bengal 711101",
      occupationOrNotes: "Relocated abroad — enrolment paused",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 6800, paymentDate: "2026-06-15", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0420" },
      { month: 7, year: 2026, status: "Partial", amountPaid: 3000, paymentDate: "2026-07-15", paymentMode: "Bank Transfer", receiptNumber: "MI-26-0497", remarks: "Relocation adjusted" },
      { month: 8, year: 2026, status: "Pending" },
    ],
  },
  {
    fullName: "Ishita Ghosh",
    classLevel: "Class XI",
    streamOrSubjects: "Humanities — Bengali, History, Political Science",
    admissionDate: "2024-05-11",
    monthlyFeeAmount: 6300,
    photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop",
    guardian: {
      primaryGuardianName: "Pallab Ghosh",
      relation: "Father",
      phone: "9831147788",
      alternatePhone: "9831147789",
      email: "pallab.ghosh@example.in",
      residentialAddress: "6, Roy Road, Behala, Kolkata, West Bengal 700034",
      occupationOrNotes: "Marine engineer",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 6300, paymentDate: "2026-06-07", paymentMode: "Card", receiptNumber: "MI-26-0421" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 6300, paymentDate: "2026-07-08", paymentMode: "Card", receiptNumber: "MI-26-0498" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 6300, paymentDate: "2026-08-07", paymentMode: "Card", receiptNumber: "MI-26-0540" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 6300, paymentDate: "2026-09-08", paymentMode: "Card", receiptNumber: "MI-26-0586" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 6300, paymentDate: "2026-10-09", paymentMode: "Card", receiptNumber: "MI-26-0628" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 6300, paymentDate: "2026-11-08", paymentMode: "Card", receiptNumber: "MI-26-0672" },
      { month: 12, year: 2026, status: "Paid", amountPaid: 6300, paymentDate: "2026-12-08", paymentMode: "Card", receiptNumber: "MI-26-0704" },
    ],
  },
  {
    fullName: "Aritra Das",
    classLevel: "Class X",
    streamOrSubjects: "Secondary Arts — Geography, Political Science, Bengali",
    admissionDate: "2022-06-25",
    monthlyFeeAmount: 5500,
    guardian: {
      primaryGuardianName: "Nirmala Das",
      relation: "Mother",
      phone: "9007788776",
      email: "nirmala.das@example.in",
      residentialAddress: "29, Netaji Road, Chandannagar, Hooghly, West Bengal 712304",
      occupationOrNotes: "Small enterprise owner",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 5500, paymentDate: "2026-06-09", paymentMode: "UPI", receiptNumber: "MI-26-0422" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 5500, paymentDate: "2026-07-09", paymentMode: "UPI", receiptNumber: "MI-26-0499" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 5500, paymentDate: "2026-08-09", paymentMode: "UPI", receiptNumber: "MI-26-0541" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 5500, paymentDate: "2026-09-11", paymentMode: "UPI", receiptNumber: "MI-26-0587" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 5500, paymentDate: "2026-10-10", paymentMode: "UPI", receiptNumber: "MI-26-0629" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 5500, paymentDate: "2026-11-11", paymentMode: "UPI", receiptNumber: "MI-26-0673" },
      { month: 12, year: 2026, status: "Partial", amountPaid: 2500, paymentDate: "2026-12-12", paymentMode: "Cash", receiptNumber: "MI-26-0705", remarks: "Balance scheduled" },
    ],
  },
  {
    fullName: "Ritika Jain",
    classLevel: "Class VII",
    streamOrSubjects: "Middle Arts — Geography, Bengali, Moral Science",
    admissionDate: "2024-05-28",
    monthlyFeeAmount: 4300,
    guardian: {
      primaryGuardianName: "Vivek Jain",
      relation: "Father",
      phone: "9835501234",
      alternatePhone: "9835501235",
      email: "vivek.jain@example.in",
      residentialAddress: "14, Shyampukur Street, Bandel, Hooghly, West Bengal 712304",
      occupationOrNotes: "Transport contractor",
    },
    payments: [
      { month: 6, year: 2026, status: "Paid", amountPaid: 4300, paymentDate: "2026-06-16", paymentMode: "Cash", receiptNumber: "MI-26-0423" },
      { month: 7, year: 2026, status: "Paid", amountPaid: 4300, paymentDate: "2026-07-16", paymentMode: "Cash", receiptNumber: "MI-26-0500" },
      { month: 8, year: 2026, status: "Paid", amountPaid: 4300, paymentDate: "2026-08-16", paymentMode: "Cash", receiptNumber: "MI-26-0542" },
      { month: 9, year: 2026, status: "Paid", amountPaid: 4300, paymentDate: "2026-09-16", paymentMode: "Cash", receiptNumber: "MI-26-0588" },
      { month: 10, year: 2026, status: "Paid", amountPaid: 4300, paymentDate: "2026-10-16", paymentMode: "Cash", receiptNumber: "MI-26-0630" },
      { month: 11, year: 2026, status: "Paid", amountPaid: 4300, paymentDate: "2026-11-16", paymentMode: "Cash", receiptNumber: "MI-26-0674" },
      { month: 12, year: 2026, status: "Pending" },
    ],
  },
];

async function ensureAdminUser(email: string, password: string, fullName: string) {
  const seedHeaders = new Headers({
    host: "localhost:4000",
    origin: "http://localhost:4000",
  });

  const existingAdmin = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);
  if (!existingAdmin[0]) {
    await db.insert(adminUsers).values({
      email,
      fullName,
      role: "super_admin",
      designation: "Principal Administrator",
      phone: "9735890032",
      isActive: 1,
    });
    console.log(`Created admin registry entry for ${email}.`);
  }

  const existingUsers = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);
  const existing = existingUsers[0];

  if (existing) {
    if (existing.role !== "admin" && existing.role !== "owner") {
      await db.update(user).set({ role: "admin" }).where(eq(user.id, existing.id));
      console.log(`Promoted ${email} to admin role.`);
    }
    return;
  }

  await auth.api.signUpEmail({
    body: { email, password, name: fullName },
    headers: seedHeaders,
  });

  const createdUsers = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);
  if (createdUsers[0]) {
    await db.update(user).set({ role: "admin" }).where(eq(user.id, createdUsers[0].id));
  }
  console.log(`Created console login for ${email}.`);
}

async function main() {
  console.log("Seeding academy records…");

  await ensureAdminUser("admin@majhi.edu", "Majhi@2026", "Asim Majhi");

  const existingStudents = await db.select({ id: students.id }).from(students).limit(1);
  if (existingStudents.length > 0) {
    console.log("Students already present — skipping student seed.");
  } else {
    let counter = 1;
    for (const seed of STUDENTS) {
      const studentCode = `MI-26-${String(counter).padStart(4, "0")}`;
      counter += 1;

      const [inserted] = await db
        .insert(students)
        .values({
          studentCode,
          fullName: seed.fullName,
          classLevel: seed.classLevel,
          streamOrSubjects: seed.streamOrSubjects,
          admissionDate: seed.admissionDate,
          monthlyFeeAmount: seed.monthlyFeeAmount,
          status: seed.status ?? "Active",
          photoUrl: seed.photoUrl ?? null,
          sessionYear: seed.sessionYear ?? "2026-27",
        })
        .returning();

      await db.insert(guardians).values({
        studentId: inserted.id,
        primaryGuardianName: seed.guardian.primaryGuardianName,
        relation: seed.guardian.relation,
        phone: seed.guardian.phone,
        alternatePhone: seed.guardian.alternatePhone ?? null,
        email: seed.guardian.email ?? null,
        residentialAddress: seed.guardian.residentialAddress,
        occupationOrNotes: seed.guardian.occupationOrNotes ?? null,
      });

      for (const payment of seed.payments) {
        const amountPaid = payment.amountPaid ?? 0;
        const amountDue = seed.monthlyFeeAmount;
        await db.insert(feePayments).values({
          studentId: inserted.id,
          billingMonth: payment.month,
          billingYear: payment.year,
          amountDue,
          amountPaid,
          paymentDate: payment.paymentDate ?? null,
          paymentMode: payment.paymentMode ?? null,
          receiptNumber: payment.receiptNumber ?? null,
          status: payment.status,
          remarks: payment.remarks ?? null,
        });
      }
    }
    console.log(`Seeded ${STUDENTS.length} students with guardians and ledger entries.`);
  }

  const inquiries = await db.select({ id: admissionInquiries.id }).from(admissionInquiries).limit(1);
  if (!inquiries.length) {
    await db.insert(admissionInquiries).values([
      {
        parentName: "Sudip Chatterjee",
        phone: "9830099001",
        email: "sudip.c@example.in",
        studentName: "Mihir Chatterjee",
        desiredClass: "Class XI",
        message: "Requesting a conversation about the Humanities track and the second-term fee schedule.",
      },
      {
        parentName: "Rupa Sen",
        phone: "9830099002",
        email: "rupa.sen@example.in",
        studentName: "Aritra Sen",
        desiredClass: "Class IX",
        message: "Would like to visit the campus and meet the lead mentor.",
      },
    ]);
    console.log("Seeded admission inquiries.");
  }

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
