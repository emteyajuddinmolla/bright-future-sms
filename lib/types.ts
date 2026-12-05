export type Role = "super-admin" | "admin" | "teacher" | "student" | "parent";

export type AttendanceStatus = "present" | "absent" | "late" | "leave";

export interface SessionUser {
  role: Role;
  name: string;
  email: string;
  title: string;
  studentId?: string;
  teacherId?: string;
  childId?: string;
}

export interface Guardian {
  name: string;
  relation: string;
  phone: string;
  email: string;
  occupation: string;
}

export interface Student {
  id: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: "Male" | "Female";
  classId: string;
  rollNo: number;
  academicYear: string;
  admissionDate: string;
  address: string;
  phone: string;
  email: string;
  bloodGroup: string;
  guardian: Guardian;
  previousSchool: string;
  status: "Active" | "Inactive";
  transportRouteId?: string;
  house: string;
  medicalNotes?: string;
}

export interface Teacher {
  id: string;
  employeeNo: string;
  firstName: string;
  lastName: string;
  designation: string;
  department: string;
  qualification: string;
  email: string;
  phone: string;
  address: string;
  joiningDate: string;
  subjects: string[];
  classIds: string[];
  salary: number;
  status: "Active" | "On leave" | "Inactive";
  gender: "Male" | "Female";
  employmentType: "Full-time" | "Part-time" | "Contract";
  isTeaching: boolean;
  bio?: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  section: string;
  stage: "Early Years" | "Primary" | "Middle School" | "Senior School";
  room: string;
  classTeacherId: string;
  capacity: number;
  academicYear: string;
  color: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  department: string;
  teacherId: string;
  classIds: string[];
  periodsPerWeek: number;
}

export interface AcademicSession {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface TimetableSlot {
  id: string;
  classId: string;
  day: string;
  period: number;
  subject: string;
  teacherId: string;
  room: string;
}

export interface FeeInvoice {
  id: string;
  studentId: string;
  feeType: string;
  title: string;
  term: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  issuedDate: string;
  payments: PaymentRecord[];
}

export interface PaymentRecord {
  id: string;
  amount: number;
  date: string;
  method: "Card" | "Bank transfer" | "Cash" | "Online";
  reference: string;
}

export interface FeeStructure {
  classId: string;
  tuition: number;
  admission: number;
  examination: number;
  transport: number;
  library: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  entityId: string;
  entityType: "student" | "teacher";
  status: AttendanceStatus;
  note?: string;
}

export interface ExamSubject {
  name: string;
  maxMarks: number;
  passMarks: number;
  date: string;
}

export interface Exam {
  id: string;
  name: string;
  type: "Term" | "Unit test" | "Midterm" | "Final";
  term: string;
  startDate: string;
  endDate: string;
  classIds: string[];
  subjects: ExamSubject[];
  status: "Upcoming" | "Ongoing" | "Completed";
  published: boolean;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  marks: Record<string, number>;
}

export interface Homework {
  id: string;
  title: string;
  description: string;
  classId: string;
  subject: string;
  teacherId: string;
  assignedDate: string;
  dueDate: string;
  attachment?: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  description: string;
  subject: string;
  classId: string;
  type: "PDF" | "Slides" | "Video" | "Worksheet";
  size: string;
  uploadedAt: string;
  teacherId: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: "Everyone" | "Teachers" | "Parents" | "Students" | string;
  category: "General" | "Event" | "Academic" | "Fees" | "Urgent";
  date: string;
  author: string;
  pinned: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "fee" | "exam" | "announcement" | "attendance" | "system";
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  contactName: string;
  contactRole: string;
  contactEmail: string;
  subject: string;
  unread: number;
  messages: ChatMessage[];
}

export interface TransportStop {
  name: string;
  time: string;
}

export interface TransportRoute {
  id: string;
  name: string;
  vehicleId: string;
  driverName: string;
  driverPhone: string;
  stops: TransportStop[];
  capacity: number;
  monthlyFee: number;
  status: "Active" | "Paused";
}

export interface Vehicle {
  id: string;
  registration: string;
  model: string;
  capacity: number;
  driverName: string;
  driverPhone: string;
  insuranceExpiry: string;
  status: "Active" | "Maintenance";
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  copiesTotal: number;
  copiesAvailable: number;
  publishYear: number;
  shelf: string;
  color: string;
}

export interface BookIssue {
  id: string;
  bookId: string;
  studentId: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
}

export interface Activity {
  id: string;
  type: "student" | "fee" | "exam" | "teacher" | "attendance" | "announcement";
  title: string;
  detail: string;
  time: string;
  actor: string;
}

export interface SchoolSettings {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  principal: string;
  currentSession: string;
  lateFee: number;
  currency: string;
  logoUrl?: string;
  gradingScale: { grade: string; min: number; remark: string }[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "Active" | "Suspended";
  lastLogin: string;
}

export interface DemoData {
  students: Student[];
  teachers: Teacher[];
  classes: SchoolClass[];
  subjects: Subject[];
  sessions: AcademicSession[];
  timetable: TimetableSlot[];
  invoices: FeeInvoice[];
  feeStructures: FeeStructure[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  results: ExamResult[];
  homework: Homework[];
  materials: StudyMaterial[];
  announcements: Announcement[];
  notifications: AppNotification[];
  conversations: Conversation[];
  routes: TransportRoute[];
  vehicles: Vehicle[];
  books: Book[];
  issues: BookIssue[];
  activities: Activity[];
  settings: SchoolSettings;
  users: UserAccount[];
}

export interface DemoAccount {
  role: Role;
  label: string;
  name: string;
  email: string;
  title: string;
  description: string;
  password: string;
}

export const ROLE_LABELS: Record<Role, string> = {
  "super-admin": "Super Admin",
  admin: "School Administrator",
  teacher: "Teacher",
  student: "Student",
  parent: "Parent",
};

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const PERIODS = [
  { period: 1, label: "Period 1", time: "08:00 – 08:45" },
  { period: 2, label: "Period 2", time: "08:50 – 09:35" },
  { period: 3, label: "Period 3", time: "09:40 – 10:25" },
  { period: 4, label: "Break", time: "10:25 – 10:45" },
  { period: 5, label: "Period 4", time: "10:45 – 11:30" },
  { period: 6, label: "Period 5", time: "11:35 – 12:20" },
  { period: 7, label: "Period 6", time: "12:25 – 13:10" },
  { period: 8, label: "Lunch", time: "13:10 – 13:50" },
  { period: 9, label: "Period 7", time: "13:50 – 14:35" },
  { period: 10, label: "Period 8", time: "14:40 – 15:25" },
];
