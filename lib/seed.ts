import type {
  AcademicSession,
  Activity,
  Announcement,
  AppNotification,
  AttendanceRecord,
  AttendanceStatus,
  Book,
  BookIssue,
  Conversation,
  DemoAccount,
  DemoData,
  Exam,
  ExamResult,
  FeeInvoice,
  FeeStructure,
  Homework,
  PaymentRecord,
  Role,
  SchoolClass,
  SchoolSettings,
  Student,
  StudyMaterial,
  Subject,
  Teacher,
  TimetableSlot,
  TransportRoute,
  UserAccount,
  Vehicle,
} from "./types";
import { DAYS } from "./types";
import { academicYearLabel, addDays, formatDate, toISODate } from "./utils";

const CURRENT_SESSION = academicYearLabel();
const now = new Date();
const TODAY = toISODate(now);

let randomSeed = 74193;
function random() {
  randomSeed = (randomSeed * 9301 + 49297) % 233280;
  return randomSeed / 233280;
}
function randomInt(min: number, max: number) {
  return Math.floor(random() * (max - min + 1)) + min;
}
function pick<T>(items: T[]): T {
  return items[Math.floor(random() * items.length)];
}
function dateOffset(days: number) {
  return toISODate(addDays(now, days));
}
function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ".");
}

export const DEMO_PASSWORD = "demo1234";

const FIRST_NAMES = [
  "Aarav", "Anaya", "Arjun", "Aisha", "Advait", "Diya", "Vivaan", "Ishaan",
  "Myra", "Kabir", "Sara", "Rohan", "Aarohi", "Dhruv", "Kiara", "Reyansh",
  "Amaira", "Advik", "Navya", "Vihaan", "Zoya", "Aryan", "Meera", "Krish",
  "Riya", "Veer", "Aanya", "Dev", "Shanaya", "Neil", "Mira", "Om",
  "Tara", "Yash", "Pia", "Ayaan", "Naina", "Isha", "Kian", "Noor",
  "Olivia", "Ethan", "Sophia", "Lucas", "Mia", "Noah", "Ava", "Leo",
  "Emma", "Oliver", "Isabella", "Charlie", "Amelia", "Henry", "Harper", "Alexander",
  "Luna", "Daniel", "Chloe", "Elijah", "Ella", "Jack", "Grace", "James",
];
const LAST_NAMES = [
  "Mehta", "Sharma", "Patel", "Khan", "Singh", "Gupta", "Verma", "Nair",
  "Iyer", "Reddy", "Kapoor", "Joshi", "Malhotra", "Rao", "Das", "Menon",
  "Shah", "Bhandari", "Bhat", "Wilson", "Smith", "Brown", "Taylor", "Anderson",
  "Martin", "Clark", "Lewis", "Walker", "Mitchell", "Scott", "Harris", "Turner",
];
const PARENT_FIRST_NAMES = [
  "Priya", "Rakesh", "Anita", "Vikram", "Sunita", "Arun", "Neha", "Sanjay",
  "Claire", "David", "Laura", "Michael", "Amina", "Omar", "Jennifer", "Robert",
  "Sofia", "Carlos", "Deepa", "Nitin", "Emma", "Thomas", "Farah", "Imran",
  "Kavita", "Ashok", "Rachel", "Mark", "Leila", "Hassan", "Grace", "Peter",
];
const STREETS = [
  "Maple Avenue", "Cedar Lane", "Orchard Road", "Lakeview Drive", "Elm Street",
  "Magnolia Court", "Pinecrest Boulevard", "Willow Way", "Sunset Terrace", "Oakridge Road",
];
const CITIES = ["Brookfield", "Riverside", "Hillcrest", "Oakwood", "Lakeside"];
const HOUSES = ["Aravalli", "Nilgiri", "Everest", "Vindhya"];
const BLOOD_GROUPS = ["A+", "B+", "O+", "AB+", "A-", "O-"];
const MEDICAL_NOTES = [
  "Mild peanut allergy — action plan on file.",
  "Uses glasses for reading.",
  "No known allergies.",
  "Carries an inhaler for sports activities.",
];

const routes: TransportRoute[] = [
  {
    id: "route-1",
    name: "North Hills Express",
    vehicleId: "veh-1",
    driverName: "Robert Fields",
    driverPhone: "+1 (415) 555-0182",
    capacity: 42,
    monthlyFee: 180,
    status: "Active",
    stops: [
      { name: "North Hills Gate", time: "07:05" },
      { name: "Maple Heights", time: "07:16" },
      { name: "Cedar Park", time: "07:26" },
      { name: "School Campus", time: "07:50" },
    ],
  },
  {
    id: "route-2",
    name: "Lakeview & Downtown",
    vehicleId: "veh-2",
    driverName: "Marcus Lee",
    driverPhone: "+1 (415) 555-0134",
    capacity: 36,
    monthlyFee: 180,
    status: "Active",
    stops: [
      { name: "Lakeview Point", time: "07:00" },
      { name: "Downtown Metro", time: "07:14" },
      { name: "Riverside Plaza", time: "07:25" },
      { name: "School Campus", time: "07:50" },
    ],
  },
  {
    id: "route-3",
    name: "Westbrook Loop",
    vehicleId: "veh-3",
    driverName: "Daniel Brooks",
    driverPhone: "+1 (415) 555-0196",
    capacity: 30,
    monthlyFee: 160,
    status: "Active",
    stops: [
      { name: "Westbrook Market", time: "07:10" },
      { name: "Pinecrest Avenue", time: "07:22" },
      { name: "Orchard Park", time: "07:32" },
      { name: "School Campus", time: "07:55" },
    ],
  },
  {
    id: "route-4",
    name: "Green Park Shuttle",
    vehicleId: "veh-4",
    driverName: "Anthony Reed",
    driverPhone: "+1 (415) 555-0121",
    capacity: 24,
    monthlyFee: 150,
    status: "Paused",
    stops: [
      { name: "Green Park", time: "07:15" },
      { name: "Willow Court", time: "07:27" },
      { name: "School Campus", time: "07:50" },
    ],
  },
];

const vehicles: Vehicle[] = [
  {
    id: "veh-1",
    registration: "BFIS-01",
    model: "Blue Bird Vision · 2023",
    capacity: 42,
    driverName: "Robert Fields",
    driverPhone: "+1 (415) 555-0182",
    insuranceExpiry: dateOffset(168),
    status: "Active",
  },
  {
    id: "veh-2",
    registration: "BFIS-02",
    model: "Thomas Saf-T-Liner · 2022",
    capacity: 36,
    driverName: "Marcus Lee",
    driverPhone: "+1 (415) 555-0134",
    insuranceExpiry: dateOffset(92),
    status: "Active",
  },
  {
    id: "veh-3",
    registration: "BFIS-03",
    model: "Ford Transit · 2024",
    capacity: 30,
    driverName: "Daniel Brooks",
    driverPhone: "+1 (415) 555-0196",
    insuranceExpiry: dateOffset(214),
    status: "Active",
  },
  {
    id: "veh-4",
    registration: "BFIS-04",
    model: "Mercedes Sprinter · 2021",
    capacity: 24,
    driverName: "Anthony Reed",
    driverPhone: "+1 (415) 555-0121",
    insuranceExpiry: dateOffset(31),
    status: "Maintenance",
  },
];

const classDefs: Array<{
  id: string;
  name: string;
  section: string;
  stage: SchoolClass["stage"];
  room: string;
  classTeacherId: string;
  count: number;
  color: string;
}> = [
  { id: "c1", name: "Nursery", section: "A", stage: "Early Years", room: "E-101", classTeacherId: "emp-013", count: 18, color: "#38bdf8" },
  { id: "c2", name: "Kindergarten", section: "A", stage: "Early Years", room: "E-102", classTeacherId: "emp-025", count: 18, color: "#22d3ee" },
  { id: "c3", name: "Grade 1", section: "A", stage: "Primary", room: "P-201", classTeacherId: "emp-011", count: 22, color: "#818cf8" },
  { id: "c4", name: "Grade 2", section: "A", stage: "Primary", room: "P-202", classTeacherId: "emp-012", count: 24, color: "#a78bfa" },
  { id: "c5", name: "Grade 3", section: "A", stage: "Primary", room: "P-203", classTeacherId: "emp-003", count: 24, color: "#c084fc" },
  { id: "c6", name: "Grade 4", section: "A", stage: "Primary", room: "P-204", classTeacherId: "emp-008", count: 24, color: "#f472b6" },
  { id: "c7", name: "Grade 5", section: "A", stage: "Middle School", room: "M-301", classTeacherId: "emp-002", count: 24, color: "#fb7185" },
  { id: "c8", name: "Grade 6", section: "A", stage: "Middle School", room: "M-302", classTeacherId: "emp-010", count: 24, color: "#fb923c" },
  { id: "c9", name: "Grade 7", section: "A", stage: "Middle School", room: "M-303", classTeacherId: "emp-009", count: 22, color: "#f59e0b" },
  { id: "c10", name: "Grade 8", section: "A", stage: "Middle School", room: "M-304", classTeacherId: "emp-001", count: 20, color: "#34d399" },
  { id: "c11", name: "Grade 8", section: "B", stage: "Middle School", room: "M-305", classTeacherId: "emp-007", count: 18, color: "#10b981" },
  { id: "c12", name: "Grade 9", section: "A", stage: "Senior School", room: "S-401", classTeacherId: "emp-004", count: 20, color: "#2dd4bf" },
  { id: "c13", name: "Grade 10", section: "A", stage: "Senior School", room: "S-402", classTeacherId: "emp-005", count: 18, color: "#06b6d4" },
  { id: "c14", name: "Grade 11", section: "Science", stage: "Senior School", room: "S-403", classTeacherId: "emp-016", count: 14, color: "#60a5fa" },
  { id: "c15", name: "Grade 12", section: "Science", stage: "Senior School", room: "S-404", classTeacherId: "emp-017", count: 10, color: "#3b82f6" },
];

const classes: SchoolClass[] = classDefs.map((entry) => ({
  id: entry.id,
  name: entry.name,
  section: entry.section,
  stage: entry.stage,
  room: entry.room,
  classTeacherId: entry.classTeacherId,
  capacity: 30,
  academicYear: CURRENT_SESSION,
  color: entry.color,
}));

const teacherSeed: Array<{
  first: string;
  last: string;
  designation: string;
  department: string;
  qualification: string;
  subjects: string[];
  classIds: string[];
  salary: number;
  gender: "Male" | "Female";
  isTeaching: boolean;
}> = [
  { first: "Sarah", last: "Mitchell", designation: "Senior English Teacher", department: "English", qualification: "M.A. English Literature, B.Ed.", subjects: ["English Language", "English Literature"], classIds: ["c7", "c10", "c11"], salary: 6200, gender: "Female", isTeaching: true },
  { first: "James", last: "Anderson", designation: "Mathematics Teacher", department: "Mathematics", qualification: "M.Sc. Mathematics, B.Ed.", subjects: ["Mathematics"], classIds: ["c7", "c8", "c9", "c10", "c11"], salary: 5900, gender: "Male", isTeaching: true },
  { first: "Priya", last: "Sharma", designation: "Science Coordinator", department: "Science", qualification: "M.Sc. Physics, B.Ed.", subjects: ["Integrated Science", "Physics"], classIds: ["c5", "c6", "c7", "c8"], salary: 6100, gender: "Female", isTeaching: true },
  { first: "Daniel", last: "Okafor", designation: "Head of Physics", department: "Science", qualification: "M.Sc. Physics, PGCE", subjects: ["Physics"], classIds: ["c12", "c13", "c14", "c15"], salary: 6800, gender: "Male", isTeaching: true },
  { first: "Elena", last: "Rossi", designation: "Chemistry Teacher", department: "Science", qualification: "M.Sc. Chemistry", subjects: ["Chemistry"], classIds: ["c12", "c13", "c14", "c15"], salary: 6400, gender: "Female", isTeaching: true },
  { first: "Michael", last: "Chen", designation: "Biology Teacher", department: "Science", qualification: "M.Sc. Biotechnology, B.Ed.", subjects: ["Biology"], classIds: ["c12", "c13", "c14", "c15"], salary: 6100, gender: "Male", isTeaching: true },
  { first: "Fatima", last: "Al-Zahra", designation: "Computer Science Lead", department: "Technology", qualification: "M.Tech Computer Science", subjects: ["Computer Science", "Design & Technology"], classIds: ["c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], salary: 6500, gender: "Female", isTeaching: true },
  { first: "David", last: "Thompson", designation: "Social Studies Teacher", department: "Humanities", qualification: "M.A. History, B.Ed.", subjects: ["Social Studies", "History"], classIds: ["c3", "c4", "c5", "c6"], salary: 5600, gender: "Male", isTeaching: true },
  { first: "Nisha", last: "Patel", designation: "Geography Teacher", department: "Humanities", qualification: "M.A. Geography", subjects: ["Geography"], classIds: ["c7", "c8", "c9", "c10", "c11"], salary: 5500, gender: "Female", isTeaching: true },
  { first: "Thomas", last: "Müller", designation: "History Teacher", department: "Humanities", qualification: "M.A. World History", subjects: ["History"], classIds: ["c7", "c8", "c9", "c10", "c11"], salary: 5700, gender: "Male", isTeaching: true },
  { first: "Grace", last: "Kim", designation: "Primary English Teacher", department: "Primary", qualification: "B.A. English, B.Ed.", subjects: ["English Language"], classIds: ["c3", "c4", "c5", "c6"], salary: 5200, gender: "Female", isTeaching: true },
  { first: "Rahul", last: "Verma", designation: "Primary Mathematics Teacher", department: "Primary", qualification: "M.Sc. Mathematics, B.Ed.", subjects: ["Mathematics"], classIds: ["c3", "c4", "c5", "c6"], salary: 5300, gender: "Male", isTeaching: true },
  { first: "Olivia", last: "Brown", designation: "Early Years Coordinator", department: "Early Years", qualification: "M.Ed. Early Childhood", subjects: ["Early Literacy", "Wellbeing"], classIds: ["c1", "c2"], salary: 5800, gender: "Female", isTeaching: true },
  { first: "Samuel", last: "Adeyemi", designation: "Physical Education Teacher", department: "Sports", qualification: "B.Sc. Sports Science", subjects: ["Physical Education"], classIds: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], salary: 5000, gender: "Male", isTeaching: true },
  { first: "Sofia", last: "Martinez", designation: "Art & Design Teacher", department: "Creative Arts", qualification: "BFA Visual Arts, B.Ed.", subjects: ["Art & Design"], classIds: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], salary: 5100, gender: "Female", isTeaching: true },
  { first: "Arjun", last: "Kapoor", designation: "Business Studies Teacher", department: "Commerce", qualification: "MBA, B.Ed.", subjects: ["Business Studies"], classIds: ["c14", "c15"], salary: 6300, gender: "Male", isTeaching: true },
  { first: "Hannah", last: "Wilson", designation: "Economics Teacher", department: "Commerce", qualification: "M.A. Economics", subjects: ["Economics"], classIds: ["c12", "c13", "c14", "c15"], salary: 6200, gender: "Female", isTeaching: true },
  { first: "Lucas", last: "Silva", designation: "French Teacher", department: "Languages", qualification: "M.A. French Studies", subjects: ["French"], classIds: ["c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], salary: 5400, gender: "Male", isTeaching: true },
  { first: "Meera", last: "Iyer", designation: "Hindi Teacher", department: "Languages", qualification: "M.A. Hindi, B.Ed.", subjects: ["Hindi"], classIds: ["c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], salary: 5200, gender: "Female", isTeaching: true },
  { first: "Noah", last: "Williams", designation: "Music Teacher", department: "Creative Arts", qualification: "B.Mus Music Performance", subjects: ["Music"], classIds: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], salary: 5000, gender: "Male", isTeaching: true },
  { first: "Amara", last: "Nwosu", designation: "School Psychologist", department: "Student Support", qualification: "M.Psych Counselling Psychology", subjects: ["Psychology"], classIds: ["c12", "c13", "c14", "c15"], salary: 6600, gender: "Female", isTeaching: true },
  { first: "Emily", last: "Carter", designation: "Media Studies Teacher", department: "Creative Arts", qualification: "M.A. Media & Communication", subjects: ["Media Studies"], classIds: ["c12", "c13", "c14", "c15"], salary: 5600, gender: "Female", isTeaching: true },
  { first: "Rohan", last: "Desai", designation: "Global Perspectives Lead", department: "Humanities", qualification: "M.A. International Relations", subjects: ["Global Perspectives"], classIds: ["c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], salary: 6000, gender: "Male", isTeaching: true },
  { first: "Isabella", last: "Costa", designation: "Wellbeing Teacher", department: "Student Support", qualification: "M.A. Education, Counselling", subjects: ["Wellbeing"], classIds: ["c1", "c2", "c3", "c4", "c5", "c6"], salary: 5400, gender: "Female", isTeaching: true },
  { first: "Aisha", last: "Rahman", designation: "Early Literacy Teacher", department: "Early Years", qualification: "B.Ed. Early Childhood", subjects: ["Early Literacy"], classIds: ["c1", "c2"], salary: 4900, gender: "Female", isTeaching: true },
  { first: "Benjamin", last: "Clark", designation: "Numeracy Teacher", department: "Early Years", qualification: "B.Ed. Primary Education", subjects: ["Early Numeracy"], classIds: ["c1", "c2"], salary: 4900, gender: "Male", isTeaching: true },
  { first: "Chloe", last: "Dubois", designation: "Head of English", department: "English", qualification: "M.A. English, PGCE", subjects: ["English Literature", "English Language"], classIds: ["c12", "c13", "c14", "c15"], salary: 6700, gender: "Female", isTeaching: true },
  { first: "Diego", last: "Alvarez", designation: "Senior Mathematics Teacher", department: "Mathematics", qualification: "M.Sc. Applied Mathematics", subjects: ["Mathematics"], classIds: ["c12", "c13", "c14", "c15"], salary: 6500, gender: "Male", isTeaching: true },
  { first: "Layla", last: "Hassan", designation: "Arabic Teacher", department: "Languages", qualification: "M.A. Arabic Language", subjects: ["Arabic"], classIds: ["c3", "c4", "c5", "c6"], salary: 5300, gender: "Female", isTeaching: true },
  { first: "Marcus", last: "Reed", designation: "Design & Technology Teacher", department: "Technology", qualification: "B.Eng Product Design", subjects: ["Design & Technology"], classIds: ["c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], salary: 5700, gender: "Male", isTeaching: true },
  { first: "Nina", last: "Petrova", designation: "Drama Teacher", department: "Creative Arts", qualification: "MFA Theatre Arts", subjects: ["Drama"], classIds: ["c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], salary: 5500, gender: "Female", isTeaching: true },
  { first: "Owen", last: "Hughes", designation: "Sports Science Teacher", department: "Sports", qualification: "M.Sc. Sports Science", subjects: ["Sports Science"], classIds: ["c12", "c13", "c14", "c15"], salary: 5800, gender: "Male", isTeaching: true },
];

const staffSeed: Array<{
  first: string;
  last: string;
  designation: string;
  department: string;
  qualification: string;
  salary: number;
  gender: "Male" | "Female";
}> = [
  { first: "Rachel", last: "Green", designation: "Finance Officer", department: "Finance & Operations", qualification: "B.Com, CPA", salary: 5100, gender: "Female" },
  { first: "Victor", last: "Santos", designation: "Admissions Officer", department: "Administration", qualification: "BBA, MBA", salary: 4700, gender: "Male" },
  { first: "Anita", last: "Kapoor", designation: "HR Manager", department: "People & Culture", qualification: "MBA Human Resources", salary: 5200, gender: "Female" },
  { first: "Liam", last: "O'Connor", designation: "School Counsellor", department: "Student Support", qualification: "M.Ed. Counselling", salary: 5000, gender: "Male" },
  { first: "Maya", last: "Fernandez", designation: "Librarian", department: "Library", qualification: "MLIS, B.A. Literature", salary: 4400, gender: "Female" },
  { first: "Ethan", last: "Brooks", designation: "Transport Coordinator", department: "Operations", qualification: "Diploma Logistics", salary: 4100, gender: "Male" },
  { first: "Zara", last: "Ahmed", designation: "IT Administrator", department: "Technology", qualification: "B.Sc. Information Systems", salary: 5300, gender: "Female" },
  { first: "Paul", last: "Robinson", designation: "Administrative Assistant", department: "Administration", qualification: "B.A. Business Administration", salary: 3900, gender: "Male" },
];

const joiningOptions = ["2018-06-12", "2019-08-05", "2020-07-20", "2021-06-14", "2022-08-01", "2023-07-10", "2024-06-24", "2025-08-11"];
const staff: Teacher[] = staffSeed.map<Teacher>((entry, index) => ({
  id: `emp-${String(teacherSeed.length + index + 1).padStart(3, "0")}`,
  employeeNo: `EMP-${String(teacherSeed.length + index + 1).padStart(3, "0")}`,
  firstName: entry.first,
  lastName: entry.last,
  designation: entry.designation,
  department: entry.department,
  qualification: entry.qualification,
  email: `${slug(entry.first)}.${slug(entry.last)}@brightfuture.edu`,
  phone: `+1 (415) 555-${String(2100 + index).slice(-4)}`,
  address: `${randomInt(8, 240)} ${pick(STREETS)}, ${pick(CITIES)}`,
  joiningDate: joiningOptions[index % joiningOptions.length],
  subjects: [],
  classIds: [],
  salary: entry.salary,
  status: index === 5 ? "On leave" : "Active",
  gender: entry.gender,
  employmentType: "Full-time",
  isTeaching: false,
  bio: "Committed to a safe, welcoming and well-run school community.",
}));

const teachers: Teacher[] = teacherSeed.map<Teacher>((entry, index) => ({
  id: `emp-${String(index + 1).padStart(3, "0")}`,
  employeeNo: `EMP-${String(index + 1).padStart(3, "0")}`,
  firstName: entry.first,
  lastName: entry.last,
  designation: entry.designation,
  department: entry.department,
  qualification: entry.qualification,
  email: `${slug(entry.first)}.${slug(entry.last)}@brightfuture.edu`,
  phone: `+1 (415) 555-${String(3100 + index).slice(-4)}`,
  address: `${randomInt(8, 240)} ${pick(STREETS)}, ${pick(CITIES)}`,
  joiningDate: joiningOptions[index % joiningOptions.length],
  subjects: entry.subjects,
  classIds: entry.classIds,
  salary: entry.salary,
  status: index === 21 ? "On leave" : "Active",
  gender: entry.gender,
  employmentType: index % 11 === 0 ? "Part-time" : "Full-time",
  isTeaching: true,
  bio: "Dedicated educator focused on helping every learner build confidence and curiosity.",
})).concat(staff);

const subjects: Subject[] = [
  { id: "sub-1", name: "English Language", code: "ENG-P", department: "English", teacherId: "emp-011", classIds: ["c3", "c4", "c5", "c6"], periodsPerWeek: 5 },
  { id: "sub-2", name: "English Language", code: "ENG-M", department: "English", teacherId: "emp-001", classIds: ["c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 5 },
  { id: "sub-3", name: "English Literature", code: "LIT-S", department: "English", teacherId: "emp-027", classIds: ["c12", "c13", "c14", "c15"], periodsPerWeek: 5 },
  { id: "sub-4", name: "Mathematics", code: "MAT-P", department: "Mathematics", teacherId: "emp-012", classIds: ["c3", "c4", "c5", "c6"], periodsPerWeek: 5 },
  { id: "sub-5", name: "Mathematics", code: "MAT-M", department: "Mathematics", teacherId: "emp-002", classIds: ["c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 5 },
  { id: "sub-6", name: "Mathematics", code: "MAT-S", department: "Mathematics", teacherId: "emp-028", classIds: ["c12", "c13", "c14", "c15"], periodsPerWeek: 5 },
  { id: "sub-7", name: "Science", code: "SCI-P", department: "Science", teacherId: "emp-003", classIds: ["c3", "c4", "c5", "c6"], periodsPerWeek: 4 },
  { id: "sub-8", name: "Integrated Science", code: "SCI-M", department: "Science", teacherId: "emp-003", classIds: ["c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 4 },
  { id: "sub-9", name: "Physics", code: "PHY-S", department: "Science", teacherId: "emp-004", classIds: ["c12", "c13", "c14", "c15"], periodsPerWeek: 4 },
  { id: "sub-10", name: "Chemistry", code: "CHE-S", department: "Science", teacherId: "emp-005", classIds: ["c12", "c13", "c14", "c15"], periodsPerWeek: 4 },
  { id: "sub-11", name: "Biology", code: "BIO-S", department: "Science", teacherId: "emp-006", classIds: ["c12", "c13", "c14", "c15"], periodsPerWeek: 4 },
  { id: "sub-12", name: "Computer Science", code: "CSC", department: "Technology", teacherId: "emp-007", classIds: ["c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], periodsPerWeek: 3 },
  { id: "sub-13", name: "Social Studies", code: "SST-P", department: "Humanities", teacherId: "emp-008", classIds: ["c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 3 },
  { id: "sub-14", name: "Geography", code: "GEO-M", department: "Humanities", teacherId: "emp-009", classIds: ["c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 2 },
  { id: "sub-15", name: "History", code: "HIS-M", department: "Humanities", teacherId: "emp-010", classIds: ["c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 2 },
  { id: "sub-16", name: "French", code: "FRE", department: "Languages", teacherId: "emp-018", classIds: ["c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], periodsPerWeek: 2 },
  { id: "sub-17", name: "Hindi", code: "HIN", department: "Languages", teacherId: "emp-019", classIds: ["c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 2 },
  { id: "sub-18", name: "Arabic", code: "ARA", department: "Languages", teacherId: "emp-029", classIds: ["c3", "c4", "c5", "c6"], periodsPerWeek: 2 },
  { id: "sub-19", name: "Art & Design", code: "ART", department: "Creative Arts", teacherId: "emp-015", classIds: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 2 },
  { id: "sub-20", name: "Music", code: "MUS", department: "Creative Arts", teacherId: "emp-020", classIds: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 2 },
  { id: "sub-21", name: "Physical Education", code: "PED", department: "Sports", teacherId: "emp-014", classIds: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"], periodsPerWeek: 3 },
  { id: "sub-22", name: "Business Studies", code: "BUS", department: "Commerce", teacherId: "emp-016", classIds: ["c14", "c15"], periodsPerWeek: 4 },
  { id: "sub-23", name: "Economics", code: "ECO", department: "Commerce", teacherId: "emp-017", classIds: ["c12", "c13", "c14", "c15"], periodsPerWeek: 3 },
  { id: "sub-24", name: "Psychology", code: "PSY", department: "Humanities", teacherId: "emp-021", classIds: ["c12", "c13", "c14", "c15"], periodsPerWeek: 2 },
  { id: "sub-25", name: "Global Perspectives", code: "GLP", department: "Humanities", teacherId: "emp-023", classIds: ["c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], periodsPerWeek: 2 },
  { id: "sub-26", name: "Early Literacy", code: "LIT-E", department: "Early Years", teacherId: "emp-025", classIds: ["c1", "c2"], periodsPerWeek: 5 },
  { id: "sub-27", name: "Early Numeracy", code: "NUM-E", department: "Early Years", teacherId: "emp-026", classIds: ["c1", "c2"], periodsPerWeek: 5 },
  { id: "sub-28", name: "Wellbeing", code: "WEL", department: "Student Support", teacherId: "emp-024", classIds: ["c1", "c2", "c3", "c4", "c5", "c6"], periodsPerWeek: 2 },
  { id: "sub-29", name: "Design & Technology", code: "DNT", department: "Technology", teacherId: "emp-030", classIds: ["c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], periodsPerWeek: 2 },
  { id: "sub-30", name: "Drama", code: "DRA", department: "Creative Arts", teacherId: "emp-031", classIds: ["c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"], periodsPerWeek: 2 },
];

const subjectsByTeacher = new Map<string, string[]>();
for (const teacher of teachers) {
  subjectsByTeacher.set(teacher.id, teacher.subjects);
}

// Generate students class by class so roll numbers stay tidy.
const students: Student[] = [];
let admissionCounter = 0;
let generatedNameIndex = 0;
let guardianIndex = 0;
const demoStudentId = "stu-aarav-mehta";
let stuId = "";

for (const [classIndex, classDef] of classDefs.entries()) {
  for (let roll = 1; roll <= classDef.count; roll++) {
    admissionCounter += 1;
    const isDemo = classDef.id === "c10" && roll === 1;
    const generatedFirst = FIRST_NAMES[generatedNameIndex % FIRST_NAMES.length];
    const generatedLast = LAST_NAMES[(generatedNameIndex * 13 + Math.floor(generatedNameIndex / FIRST_NAMES.length) * 5) % LAST_NAMES.length];
    generatedNameIndex += 1;
    const firstName = isDemo ? "Aarav" : generatedFirst;
    const lastName = isDemo ? "Mehta" : generatedLast;
    const gender: "Male" | "Female" = isDemo ? "Male" : /a$|i$|y$/.test(firstName) || ["Meera", "Mira", "Tara", "Isha", "Noor", "Grace", "Riya", "Shanaya", "Navya", "Amaira", "Aarohi", "Anaya", "Diya", "Myra", "Kiara", "Zoya", "Aanya", "Pia", "Naina"].includes(firstName) ? "Female" : "Male";
    const guardianNameIndex = (guardianIndex + Math.floor(generatedNameIndex / FIRST_NAMES.length) * 7) % PARENT_FIRST_NAMES.length;
    const guardianFirst = isDemo ? "Priya" : PARENT_FIRST_NAMES[guardianNameIndex];
    guardianIndex += 1;
    const guardianRelation = isDemo ? "Mother" : guardianNameIndex % 2 === 0 ? "Mother" : "Father";
    const birthYear = 2026 - (Number(classDef.name.match(/\d+/)?.[0] || 0) + 4);
    const dobMonth = String(randomInt(1, 12)).padStart(2, "0");
    const dobDay = String(randomInt(1, 28)).padStart(2, "0");
    const studentId = isDemo ? demoStudentId : `stu-${String(admissionCounter).padStart(4, "0")}`;
    if (isDemo) stuId = studentId;
    const routeId = !isDemo && admissionCounter % 5 === 0 ? routes[admissionCounter % 4].id : isDemo ? "route-1" : undefined;
    const guardianEmailFirst = isDemo ? "parent" : `${slug(guardianFirst)}.${slug(lastName)}${admissionCounter}`;
    const studentEmailFirst = isDemo ? "student" : `${slug(firstName)}.${slug(lastName)}${admissionCounter}`;

    students.push({
      id: studentId,
      admissionNo: isDemo ? "BFIS/2026/0118" : `BFIS/${CURRENT_SESSION.slice(0, 4)}/${String(admissionCounter).padStart(4, "0")}`,
      firstName,
      lastName,
      dob: isDemo ? "2012-07-18" : `${birthYear}-${dobMonth}-${dobDay}`,
      gender,
      classId: classDef.id,
      rollNo: roll,
      academicYear: CURRENT_SESSION,
      admissionDate: isDemo ? "2024-08-19" : dateOffset(-randomInt(20, 1300)),
      address: isDemo ? "42 Rosewood Avenue, Brookfield" : `${randomInt(8, 280)} ${pick(STREETS)}, ${pick(CITIES)}`,
      phone: isDemo ? "+1 (415) 555-0108" : `+1 (415) 555-${String(4100 + admissionCounter).slice(-4)}`,
      email: isDemo ? "student@brightfuture.edu" : `${studentEmailFirst}@student.brightfuture.edu`,
      bloodGroup: isDemo ? "O+" : pick(BLOOD_GROUPS),
      guardian: {
        name: isDemo ? "Priya Mehta" : `${guardianFirst} ${lastName}`,
        relation: guardianRelation,
        phone: isDemo ? "+1 (415) 555-0108" : `+1 (415) 555-${String(6100 + admissionCounter).slice(-4)}`,
        email: isDemo ? "parent@brightfuture.edu" : `${guardianEmailFirst}@gmail.com`,
        occupation: isDemo ? "Product Designer" : pick(["Software Engineer", "Doctor", "Business Owner", "Architect", "Teacher", "Finance Manager", "Consultant"]),
      },
      previousSchool: isDemo ? "Brookfield International Academy" : admissionCounter % 3 === 0 ? "Little Scholars School" : "—",
      status: admissionCounter % 89 === 0 ? "Inactive" : "Active",
      transportRouteId: routeId,
      house: isDemo ? "Everest" : HOUSES[(admissionCounter + classIndex) % HOUSES.length],
      medicalNotes: admissionCounter % 37 === 0 ? pick(MEDICAL_NOTES) : "No known allergies.",
    });
  }
}

const demoStudent = students.find((student) => student.id === demoStudentId)!;
const demoTeacher = teachers.find((teacher) => teacher.id === "emp-001")!;

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "super-admin",
    label: "Super Admin",
    name: "Alex Morgan",
    email: "superadmin@brightfuture.edu",
    title: "Platform Owner",
    description: "Full platform access, user roles and school-wide configuration.",
    password: DEMO_PASSWORD,
  },
  {
    role: "admin",
    label: "School Administrator",
    name: "Olivia Bennett",
    email: "admin@brightfuture.edu",
    title: "School Administrator",
    description: "Run academics, admissions, staff, fees and daily operations.",
    password: DEMO_PASSWORD,
  },
  {
    role: "teacher",
    label: "Teacher",
    name: "Sarah Mitchell",
    email: "teacher@brightfuture.edu",
    title: "Senior English Teacher · Grade 8A",
    description: "Manage assigned classes, attendance, marks and homework.",
    password: DEMO_PASSWORD,
  },
  {
    role: "student",
    label: "Student",
    name: "Aarav Mehta",
    email: "student@brightfuture.edu",
    title: "Grade 8A · Roll 1",
    description: "See classes, results, homework, resources and attendance.",
    password: DEMO_PASSWORD,
  },
  {
    role: "parent",
    label: "Parent",
    name: "Priya Mehta",
    email: "parent@brightfuture.edu",
    title: "Parent of Aarav Mehta · Grade 8A",
    description: "Follow your child's progress, attendance, fees and notices.",
    password: DEMO_PASSWORD,
  },
];

const sessions: AcademicSession[] = [
  { id: "session-2024", name: "2024–25", startDate: "2024-08-19", endDate: "2025-06-27", isCurrent: false },
  { id: "session-2025", name: "2025–26", startDate: "2025-08-18", endDate: "2026-06-26", isCurrent: false },
  { id: "session-2026", name: CURRENT_SESSION, startDate: dateOffset(-110), endDate: dateOffset(190), isCurrent: true },
];

// Timetable: rotate through each class's allocated subjects, while ensuring a
// teacher is never booked into two classrooms in the same period.
const timetable: TimetableSlot[] = [];
const bookedTeachers = new Set<string>();
for (let dayIndex = 0; dayIndex < DAYS.length; dayIndex += 1) {
  for (let period = 1; period <= 8; period += 1) {
    for (const [classIndex, schoolClass] of classes.entries()) {
      const eligible = subjects.filter((subject) => subject.classIds.includes(schoolClass.id));
      const start = (dayIndex * 5 + period * 3 + classIndex * 2) % eligible.length;
      let selected = eligible[start];
      for (let attempt = 0; attempt < eligible.length; attempt += 1) {
        const candidate = eligible[(start + attempt) % eligible.length];
        if (!bookedTeachers.has(`${DAYS[dayIndex]}-${period}-${candidate.teacherId}`)) {
          selected = candidate;
          break;
        }
      }
      bookedTeachers.add(`${DAYS[dayIndex]}-${period}-${selected.teacherId}`);
      timetable.push({
        id: `tt-${schoolClass.id}-${dayIndex}-${period}`,
        classId: schoolClass.id,
        day: DAYS[dayIndex],
        period,
        subject: selected.name,
        teacherId: selected.teacherId,
        room: schoolClass.room,
      });
    }
  }
}

// Attendance for the last 22 school days, plus today (even if it is a weekend).
const attendanceDates: string[] = [];
let offset = 0;
while (attendanceDates.length < 22) {
  const date = addDays(now, -offset);
  if (offset === 0 || (date.getDay() !== 0 && date.getDay() !== 6)) {
    attendanceDates.push(toISODate(date));
  }
  offset += 1;
}
const attendance: AttendanceRecord[] = [];
let attendanceCounter = 0;
for (const [dateIndex, date] of attendanceDates.entries()) {
  for (const student of students) {
    const roll = random();
    let status: AttendanceStatus = "present";
    if (roll > 0.965) status = "absent";
    else if (roll > 0.935) status = "leave";
    else if (roll > 0.9) status = "late";
    if (dateIndex === 0 && student.id === demoStudentId) status = "present";
    attendanceCounter += 1;
    attendance.push({
      id: `att-${attendanceCounter}`,
      date,
      entityId: student.id,
      entityType: "student",
      status,
    });
  }
  for (const teacher of teachers) {
    const roll = random();
    const status: AttendanceStatus = roll > 0.975 ? "absent" : roll > 0.955 ? "leave" : roll > 0.93 ? "late" : "present";
    attendanceCounter += 1;
    attendance.push({
      id: `att-${attendanceCounter}`,
      date,
      entityId: teacher.id,
      entityType: "teacher",
      status,
    });
  }
}

const feeStructures: FeeStructure[] = classes.map((schoolClass) => {
  const tuition =
    schoolClass.stage === "Early Years"
      ? 6400
      : schoolClass.stage === "Primary"
        ? 7800
        : schoolClass.stage === "Middle School"
          ? 9200
          : 11400;
  return {
    classId: schoolClass.id,
    tuition,
    admission: schoolClass.stage === "Senior School" ? 1800 : 1500,
    examination: 280,
    transport: 1800,
    library: 120,
  };
});

const paymentMethods: PaymentRecord["method"][] = ["Card", "Bank transfer", "Online", "Cash"];
const invoices: FeeInvoice[] = [];
let invoiceCounter = 0;

function addInvoice(
  student: Student,
  feeType: string,
  title: string,
  term: string,
  amount: number,
  dueDate: string,
  issuedDate: string,
  state: "paid" | "partial" | "unpaid",
) {
  invoiceCounter += 1;
  const paidAmount = state === "paid" ? amount : state === "partial" ? Math.round(amount * (0.35 + random() * 0.35)) : 0;
  const payments: PaymentRecord[] = [];
  if (paidAmount > 0) {
    const maxDaysAgo = Math.max(1, Math.round((now.getTime() - new Date(issuedDate).getTime()) / 86400000) - 1);
    const paidDaysAgo = randomInt(0, Math.min(maxDaysAgo, 70));
    payments.push({
      id: `pay-${invoiceCounter}`,
      amount: paidAmount,
      date: dateOffset(-paidDaysAgo),
      method: paymentMethods[invoiceCounter % paymentMethods.length],
      reference: `TXN-${String(870130 + invoiceCounter)}`,
    });
  }
  invoices.push({
    id: `INV-${CURRENT_SESSION.slice(0, 4)}-${String(invoiceCounter).padStart(4, "0")}`,
    studentId: student.id,
    feeType,
    title,
    term,
    amount,
    paidAmount,
    dueDate,
    issuedDate,
    payments,
  });
}

students.forEach((student, index) => {
  const fee = feeStructures.find((entry) => entry.classId === student.classId)!;
  const termAmount = Math.round(fee.tuition / 3 / 10) * 10;
  addInvoice(student, "Tuition", "Term 1 tuition", "Term 1", termAmount, dateOffset(-82), dateOffset(-114), index % 41 === 0 ? "partial" : "paid");
  const term2State: "paid" | "partial" | "unpaid" = index % 13 === 0 ? "unpaid" : index % 9 === 0 ? "partial" : "paid";
  addInvoice(student, "Tuition", "Term 2 tuition", "Term 2", termAmount, dateOffset(12), dateOffset(-22), term2State);
  const annualCharges = fee.examination + fee.library;
  const chargesState: "paid" | "partial" | "unpaid" = index % 8 === 0 ? "unpaid" : index % 17 === 0 ? "partial" : "paid";
  addInvoice(student, "Annual charges", "Examination & library fees", "Annual", annualCharges, dateOffset(-6), dateOffset(-36), chargesState);
  if (student.transportRouteId) {
    const route = routes.find((entry) => entry.id === student.transportRouteId)!;
    const transportState: "paid" | "partial" | "unpaid" = index % 7 === 0 ? "unpaid" : index % 11 === 0 ? "partial" : "paid";
    addInvoice(student, "Transport", "Quarterly transport fee", "Term 2", route.monthlyFee * 3, dateOffset(8), dateOffset(-9), transportState);
  }
});

const examSubjectSets = {
  middle: [
    { name: "English", maxMarks: 100, passMarks: 40, date: dateOffset(-77) },
    { name: "Mathematics", maxMarks: 100, passMarks: 40, date: dateOffset(-75) },
    { name: "Science", maxMarks: 100, passMarks: 40, date: dateOffset(-73) },
    { name: "Social Studies", maxMarks: 100, passMarks: 40, date: dateOffset(-71) },
    { name: "Hindi", maxMarks: 100, passMarks: 40, date: dateOffset(-69) },
    { name: "Computer Science", maxMarks: 100, passMarks: 40, date: dateOffset(-67) },
  ],
  senior: [
    { name: "English", maxMarks: 100, passMarks: 40, date: dateOffset(-77) },
    { name: "Mathematics", maxMarks: 100, passMarks: 40, date: dateOffset(-75) },
    { name: "Physics", maxMarks: 100, passMarks: 40, date: dateOffset(-73) },
    { name: "Chemistry", maxMarks: 100, passMarks: 40, date: dateOffset(-71) },
    { name: "Biology", maxMarks: 100, passMarks: 40, date: dateOffset(-69) },
    { name: "Computer Science", maxMarks: 100, passMarks: 40, date: dateOffset(-67) },
  ],
  primary: [
    { name: "English", maxMarks: 100, passMarks: 40, date: dateOffset(-77) },
    { name: "Mathematics", maxMarks: 100, passMarks: 40, date: dateOffset(-75) },
    { name: "Science", maxMarks: 100, passMarks: 40, date: dateOffset(-73) },
    { name: "Social Studies", maxMarks: 100, passMarks: 40, date: dateOffset(-71) },
    { name: "Hindi", maxMarks: 100, passMarks: 40, date: dateOffset(-69) },
    { name: "Computer Science", maxMarks: 100, passMarks: 40, date: dateOffset(-67) },
  ],
};

const exams: Exam[] = [
  {
    id: "exam-1",
    name: "First Term Examination",
    type: "Term",
    term: "Term 1",
    startDate: dateOffset(-78),
    endDate: dateOffset(-66),
    classIds: ["c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"],
    subjects: examSubjectSets.middle,
    status: "Completed",
    published: true,
  },
  {
    id: "exam-2",
    name: "Senior School Term Examination",
    type: "Term",
    term: "Term 1",
    startDate: dateOffset(-78),
    endDate: dateOffset(-66),
    classIds: ["c12", "c13", "c14", "c15"],
    subjects: examSubjectSets.senior,
    status: "Completed",
    published: true,
  },
  {
    id: "exam-3",
    name: "Winter Examinations",
    type: "Midterm",
    term: "Term 2",
    startDate: dateOffset(10),
    endDate: dateOffset(18),
    classIds: ["c7", "c8", "c9", "c10", "c11"],
    subjects: examSubjectSets.middle,
    status: "Upcoming",
    published: false,
  },
  {
    id: "exam-4",
    name: "Winter Examinations — Senior",
    type: "Midterm",
    term: "Term 2",
    startDate: dateOffset(11),
    endDate: dateOffset(19),
    classIds: ["c12", "c13", "c14", "c15"],
    subjects: examSubjectSets.senior,
    status: "Upcoming",
    published: false,
  },
  {
    id: "exam-5",
    name: "Primary Unit Test III",
    type: "Unit test",
    term: "Term 2",
    startDate: dateOffset(38),
    endDate: dateOffset(42),
    classIds: ["c3", "c4", "c5", "c6"],
    subjects: examSubjectSets.primary,
    status: "Upcoming",
    published: false,
  },
];

const results: ExamResult[] = [];
for (const exam of exams.filter((entry) => entry.status === "Completed")) {
  const eligibleStudents = students.filter((student) => exam.classIds.includes(student.classId));
  for (const student of eligibleStudents) {
    const marks: Record<string, number> = {};
    exam.subjects.forEach((subject) => {
      if (student.id === demoStudentId) {
        const demoMarks: Record<string, number> = { English: 92, Mathematics: 95, Science: 88, "Social Studies": 90, Hindi: 84, "Computer Science": 96 };
        marks[subject.name] = demoMarks[subject.name] ?? randomInt(72, 96);
      } else {
        marks[subject.name] = randomInt(54, 99);
      }
    });
    results.push({
      id: `res-${exam.id}-${student.id}`,
      examId: exam.id,
      studentId: student.id,
      marks,
    });
  }
}

const homework: Homework[] = [
  {
    id: "hw-1",
    title: "Character analysis: The Giver",
    description: "Write a 500-word analysis of Jonas's character development in chapters 8–12. Use at least three quotations and connect them to the theme of choice.",
    classId: "c10",
    subject: "English Language",
    teacherId: "emp-001",
    assignedDate: dateOffset(-1),
    dueDate: dateOffset(3),
    attachment: "the-giver-study-guide.pdf",
  },
  {
    id: "hw-2",
    title: "Linear equations worksheet",
    description: "Complete questions 1–18 on the algebra worksheet. Show every step and check your final answers using substitution.",
    classId: "c10",
    subject: "Mathematics",
    teacherId: "emp-002",
    assignedDate: dateOffset(-2),
    dueDate: dateOffset(1),
    attachment: "linear-equations-practice.pdf",
  },
  {
    id: "hw-3",
    title: "Chemical reactions lab report",
    description: "Submit your observations and conclusions from the displacement reaction lab. Include a labelled diagram and balanced equations.",
    classId: "c10",
    subject: "Integrated Science",
    teacherId: "emp-003",
    assignedDate: dateOffset(-4),
    dueDate: dateOffset(4),
  },
  {
    id: "hw-4",
    title: "Map skills: Rivers of South Asia",
    description: "Create a thematic map showing five major river systems. Add a legend and a short explanation of their economic importance.",
    classId: "c9",
    subject: "Geography",
    teacherId: "emp-009",
    assignedDate: dateOffset(-1),
    dueDate: dateOffset(5),
  },
  {
    id: "hw-5",
    title: "Build a webpage layout",
    description: "Create a responsive page using semantic HTML and CSS grid. Your page should include navigation, two content sections and a footer.",
    classId: "c11",
    subject: "Computer Science",
    teacherId: "emp-007",
    assignedDate: dateOffset(-3),
    dueDate: dateOffset(2),
  },
  {
    id: "hw-6",
    title: "Newton's laws in everyday life",
    description: "Select three examples of Newton's laws around your home and explain the forces involved with simple diagrams.",
    classId: "c12",
    subject: "Physics",
    teacherId: "emp-004",
    assignedDate: dateOffset(-2),
    dueDate: dateOffset(4),
  },
  {
    id: "hw-7",
    title: "Reading journal — Week 6",
    description: "Read for 20 minutes each evening and complete the Monday–Friday reading journal slip.",
    classId: "c3",
    subject: "English Language",
    teacherId: "emp-011",
    assignedDate: dateOffset(-1),
    dueDate: dateOffset(2),
  },
  {
    id: "hw-8",
    title: "Market structures comparison",
    description: "Compare perfect competition and monopolistic competition using real-world examples. Two pages, typed.",
    classId: "c14",
    subject: "Economics",
    teacherId: "emp-017",
    assignedDate: dateOffset(-3),
    dueDate: dateOffset(6),
  },
];

const materials: StudyMaterial[] = [
  {
    id: "mat-1",
    title: "The Giver — complete study guide",
    description: "Chapter summaries, key themes, character map and examination-style questions.",
    subject: "English Language",
    classId: "c10",
    type: "PDF",
    size: "2.4 MB",
    uploadedAt: dateOffset(-7),
    teacherId: "emp-001",
  },
  {
    id: "mat-2",
    title: "Algebra I formula reference",
    description: "A one-page reference of essential formulas for linear equations and inequalities.",
    subject: "Mathematics",
    classId: "c10",
    type: "PDF",
    size: "860 KB",
    uploadedAt: dateOffset(-12),
    teacherId: "emp-002",
  },
  {
    id: "mat-3",
    title: "Chemical reactions — lab safety slides",
    description: "Safety procedures and equipment guide for the Grade 8 laboratory programme.",
    subject: "Integrated Science",
    classId: "c10",
    type: "Slides",
    size: "4.1 MB",
    uploadedAt: dateOffset(-5),
    teacherId: "emp-003",
  },
  {
    id: "mat-4",
    title: "Chapter 6: Cell structure",
    description: "Annotated diagrams and a recap quiz for the cell structure unit.",
    subject: "Biology",
    classId: "c12",
    type: "PDF",
    size: "1.8 MB",
    uploadedAt: dateOffset(-8),
    teacherId: "emp-006",
  },
  {
    id: "mat-5",
    title: "Responsive design worksheet",
    description: "Practice media queries with a real-world layout challenge.",
    subject: "Computer Science",
    classId: "c11",
    type: "Worksheet",
    size: "640 KB",
    uploadedAt: dateOffset(-9),
    teacherId: "emp-007",
  },
  {
    id: "mat-6",
    title: "Reading comprehension video lesson",
    description: "A 14-minute walkthrough of inference and summarising techniques.",
    subject: "English Language",
    classId: "c3",
    type: "Video",
    size: "18 MB",
    uploadedAt: dateOffset(-3),
    teacherId: "emp-011",
  },
  {
    id: "mat-7",
    title: "Trigonometric identities — revision deck",
    description: "Revision slides covering identities, worked examples and common mistakes.",
    subject: "Mathematics",
    classId: "c12",
    type: "Slides",
    size: "3.2 MB",
    uploadedAt: dateOffset(-11),
    teacherId: "emp-028",
  },
  {
    id: "mat-8",
    title: "Macroeconomics case study pack",
    description: "Three recent case studies with guided discussion questions.",
    subject: "Economics",
    classId: "c14",
    type: "PDF",
    size: "5.6 MB",
    uploadedAt: dateOffset(-4),
    teacherId: "emp-017",
  },
];

const announcements: Announcement[] = [
  {
    id: "ann-1",
    title: "Term 2 fee payment reminder",
    body: "A friendly reminder that Term 2 tuition fees are due on the 15th. Families can pay online or at the accounts office between 8:30 AM and 3:30 PM. If you have already paid, please disregard this notice.",
    audience: "Parents",
    category: "Fees",
    date: dateOffset(-1),
    author: "Accounts Office",
    pinned: true,
  },
  {
    id: "ann-2",
    title: "Winter Examinations schedule published",
    body: "The detailed timetable for the Winter Examinations is now available. Students should report to their examination halls 15 minutes before each paper. Please check the exam module for your personalised schedule.",
    audience: "Everyone",
    category: "Academic",
    date: dateOffset(-2),
    author: "Academic Office",
    pinned: true,
  },
  {
    id: "ann-3",
    title: "Annual Science & Innovation Fair",
    body: "Our Annual Science & Innovation Fair takes place next month in the Main Atrium. Project registration closes this Friday. Parents are warmly invited to the public showcase from 1:00 PM.",
    audience: "Everyone",
    category: "Event",
    date: dateOffset(-3),
    author: "Science Department",
    pinned: false,
  },
  {
    id: "ann-4",
    title: "Grade 8A: Parent-teacher conference",
    body: "Grade 8A parent-teacher conferences will be held on the 18th from 3:00–6:00 PM. Booking links will be shared via the parent portal. We look forward to discussing each student's progress.",
    audience: "Grade 8 – A",
    category: "Event",
    date: dateOffset(-4),
    author: "Sarah Mitchell",
    pinned: false,
  },
  {
    id: "ann-5",
    title: "Library extended hours during exams",
    body: "The library will remain open until 5:30 PM from next week to support revision. Group study rooms can be booked at the front desk.",
    audience: "Students",
    category: "General",
    date: dateOffset(-5),
    author: "Library",
    pinned: false,
  },
  {
    id: "ann-6",
    title: "Road safety update: North Hills route",
    body: "Due to roadworks on Maple Avenue, the North Hills school bus will use an alternate stop at Cedar Park from Monday until further notice. Pick-up times remain unchanged.",
    audience: "Parents",
    category: "Urgent",
    date: dateOffset(-6),
    author: "Transport Office",
    pinned: false,
  },
  {
    id: "ann-7",
    title: "Staff professional development day",
    body: "A reminder that Friday will be a staff professional development day. There will be no classes for students. The campus offices will remain open until 1:00 PM.",
    audience: "Teachers",
    category: "General",
    date: dateOffset(-8),
    author: "Principal's Office",
    pinned: false,
  },
];

const notifications: AppNotification[] = [
  {
    id: "notif-1",
    title: "Term 2 fees due soon",
    message: "Aarav Mehta's Term 2 tuition invoice is due in 12 days.",
    time: "12 min ago",
    read: false,
    type: "fee",
  },
  {
    id: "notif-2",
    title: "Winter exam schedule ready",
    message: "The exam timetable for Grade 8A has been published.",
    time: "1 hr ago",
    read: false,
    type: "exam",
  },
  {
    id: "notif-3",
    title: "New parent announcement",
    message: "Sarah Mitchell posted an update for Grade 8A parents.",
    time: "3 hrs ago",
    read: true,
    type: "announcement",
  },
  {
    id: "notif-4",
    title: "Attendance updated",
    message: "Today's Grade 8A attendance is marked and saved.",
    time: "Yesterday",
    read: true,
    type: "attendance",
  },
];

const conversations: Conversation[] = [
  {
    id: "conv-1",
    contactName: "Sarah Mitchell",
    contactRole: "English Teacher · Grade 8A",
    contactEmail: "sarah.mitchell@brightfuture.edu",
    subject: "Aarav's recent progress",
    unread: 1,
    messages: [
      { id: "msg-1", senderId: "emp-001", senderName: "Sarah Mitchell", text: "Good morning Priya, I wanted to share that Aarav has made excellent progress in his English analysis work this term.", timestamp: "Yesterday, 9:42 AM" },
      { id: "msg-2", senderId: "parent", senderName: "Priya Mehta", text: "That's wonderful to hear. He has been much more confident about reading at home. Is there anything we should focus on before the winter exams?", timestamp: "Yesterday, 10:05 AM" },
      { id: "msg-3", senderId: "emp-001", senderName: "Sarah Mitchell", text: "Encourage him to keep using quotations to support his points. I've added a revision guide to the study materials. I'm happy to go through it with him in class.", timestamp: "Yesterday, 10:18 AM" },
      { id: "msg-4", senderId: "emp-001", senderName: "Sarah Mitchell", text: "Also, I've booked a five-minute slot for us at the parent-teacher conference on the 18th. Looking forward to seeing you there!", timestamp: "Today, 8:12 AM" },
    ],
  },
  {
    id: "conv-2",
    contactName: "Accounts Office",
    contactRole: "Fees & Finance",
    contactEmail: "accounts@brightfuture.edu",
    subject: "Term 2 fee receipt",
    unread: 0,
    messages: [
      { id: "msg-5", senderId: "admin", senderName: "Rachel Green", text: "Dear Mrs. Mehta, we have received your Term 2 payment. The receipt is available to download from the Fees section of your portal.", timestamp: "Mon, 11:20 AM" },
      { id: "msg-6", senderId: "parent", senderName: "Priya Mehta", text: "Thank you, I can see it now. Could you also confirm whether the transport fee is included in that invoice?", timestamp: "Mon, 1:04 PM" },
      { id: "msg-7", senderId: "admin", senderName: "Rachel Green", text: "The transport fee is billed separately on a quarterly basis. You can view the upcoming transport invoice under Fees — it is due next week.", timestamp: "Mon, 1:32 PM" },
    ],
  },
  {
    id: "conv-3",
    contactName: "Nisha Patel",
    contactRole: "Geography Teacher",
    contactEmail: "nisha.patel@brightfuture.edu",
    subject: "Geography field trip permission",
    unread: 2,
    messages: [
      { id: "msg-8", senderId: "emp-009", senderName: "Nisha Patel", text: "Dear parents, we are planning a field trip to the river conservation centre next month. The permission form is attached to the announcement.", timestamp: "Tue, 3:10 PM" },
      { id: "msg-9", senderId: "emp-009", senderName: "Nisha Patel", text: "Please return the signed form by Friday so that we can confirm numbers with the centre.", timestamp: "Tue, 3:12 PM" },
    ],
  },
  {
    id: "conv-4",
    contactName: "Principal's Office",
    contactRole: "School Administration",
    contactEmail: "principal@brightfuture.edu",
    subject: "Parent-teacher conference booking",
    unread: 0,
    messages: [
      { id: "msg-10", senderId: "admin", senderName: "Olivia Bennett", text: "Booking for the parent-teacher conference is now open. Appointments can be selected from your parent dashboard.", timestamp: "Last week" },
    ],
  },
];

const books: Book[] = [
  { id: "book-1", title: "The Giver", author: "Lois Lowry", isbn: "978-0-547-42326-1", category: "Fiction", copiesTotal: 12, copiesAvailable: 12, publishYear: 1993, shelf: "F-12", color: "#475569" },
  { id: "book-2", title: "The Alchemist", author: "Paulo Coelho", isbn: "978-0-06-250217-9", category: "Fiction", copiesTotal: 8, copiesAvailable: 8, publishYear: 1988, shelf: "F-08", color: "#b45309" },
  { id: "book-3", title: "Wonder", author: "R.J. Palacio", isbn: "978-0-375-86902-0", category: "Fiction", copiesTotal: 10, copiesAvailable: 10, publishYear: 2012, shelf: "F-16", color: "#0f766e" },
  { id: "book-4", title: "A Brief History of Time", author: "Stephen Hawking", isbn: "978-0-553-38016-3", category: "Science", copiesTotal: 6, copiesAvailable: 6, publishYear: 1988, shelf: "S-03", color: "#1e3a8a" },
  { id: "book-5", title: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari", isbn: "978-0-06-231609-7", category: "History", copiesTotal: 7, copiesAvailable: 7, publishYear: 2011, shelf: "H-04", color: "#7c2d12" },
  { id: "book-6", title: "The Boy Who Harnessed the Wind", author: "William Kamkwamba", isbn: "978-0-14-751618-4", category: "Biography", copiesTotal: 5, copiesAvailable: 5, publishYear: 2009, shelf: "B-02", color: "#15803d" },
  { id: "book-7", title: "Matilda", author: "Roald Dahl", isbn: "978-0-14-241037-0", category: "Fiction", copiesTotal: 9, copiesAvailable: 9, publishYear: 1988, shelf: "F-04", color: "#86198f" },
  { id: "book-8", title: "A Short History of Nearly Everything", author: "Bill Bryson", isbn: "978-0-7679-0818-4", category: "Science", copiesTotal: 5, copiesAvailable: 5, publishYear: 2003, shelf: "S-07", color: "#0369a1" },
  { id: "book-9", title: "The Diary of a Young Girl", author: "Anne Frank", isbn: "978-0-553-29698-3", category: "Biography", copiesTotal: 8, copiesAvailable: 8, publishYear: 1947, shelf: "B-06", color: "#9f1239" },
  { id: "book-10", title: "The Hunger Games", author: "Suzanne Collins", isbn: "978-0-439-02348-1", category: "Fiction", copiesTotal: 11, copiesAvailable: 11, publishYear: 2008, shelf: "F-21", color: "#166534" },
  { id: "book-11", title: "Long Walk to Freedom", author: "Nelson Mandela", isbn: "978-0-316-87496-3", category: "Biography", copiesTotal: 4, copiesAvailable: 4, publishYear: 1994, shelf: "B-09", color: "#92400e" },
  { id: "book-12", title: "NCERT Science — Grade 8", author: "NCERT", isbn: "978-81-7450-856-7", category: "Textbook", copiesTotal: 30, copiesAvailable: 30, publishYear: 2024, shelf: "T-08", color: "#1d4ed8" },
  { id: "book-13", title: "The Outsiders", author: "S.E. Hinton", isbn: "978-0-14-240733-2", category: "Fiction", copiesTotal: 8, copiesAvailable: 8, publishYear: 1967, shelf: "F-18", color: "#4338ca" },
  { id: "book-14", title: "Cosmos", author: "Carl Sagan", isbn: "978-0-345-53943-4", category: "Science", copiesTotal: 5, copiesAvailable: 5, publishYear: 1980, shelf: "S-11", color: "#1e40af" },
  { id: "book-15", title: "Malgudi Days", author: "R.K. Narayan", isbn: "978-0-14-303965-5", category: "Fiction", copiesTotal: 7, copiesAvailable: 7, publishYear: 1943, shelf: "F-07", color: "#a16207" },
  { id: "book-16", title: "The Story of My Experiments with Truth", author: "M.K. Gandhi", isbn: "978-0-8070-5902-7", category: "Biography", copiesTotal: 4, copiesAvailable: 4, publishYear: 1929, shelf: "B-11", color: "#78350f" },
  { id: "book-17", title: "Computer Science Illuminated", author: "Nell Dale", isbn: "978-1-284-05591-7", category: "Technology", copiesTotal: 6, copiesAvailable: 6, publishYear: 2015, shelf: "T-14", color: "#0e7490" },
  { id: "book-18", title: "The Curious Incident of the Dog in the Night-Time", author: "Mark Haddon", isbn: "978-1-4000-3271-6", category: "Fiction", copiesTotal: 6, copiesAvailable: 6, publishYear: 2003, shelf: "F-23", color: "#9a3412" },
];

const issueStates = [
  { bookIndex: 0, studentOffset: 23, issuedDays: -10, dueDays: 4, returned: false },
  { bookIndex: 1, studentOffset: 51, issuedDays: -22, dueDays: -8, returned: false },
  { bookIndex: 2, studentOffset: 0, issuedDays: -5, dueDays: 9, returned: false },
  { bookIndex: 3, studentOffset: 76, issuedDays: -32, dueDays: -18, returned: true },
  { bookIndex: 4, studentOffset: 109, issuedDays: -17, dueDays: 0, returned: false },
  { bookIndex: 5, studentOffset: 147, issuedDays: -26, dueDays: -12, returned: true },
  { bookIndex: 6, studentOffset: 28, issuedDays: -12, dueDays: 2, returned: false },
  { bookIndex: 7, studentOffset: 186, issuedDays: -8, dueDays: 6, returned: false },
  { bookIndex: 8, studentOffset: 63, issuedDays: -40, dueDays: -26, returned: false },
  { bookIndex: 9, studentOffset: 202, issuedDays: -3, dueDays: 11, returned: false },
  { bookIndex: 11, studentOffset: 94, issuedDays: -14, dueDays: 0, returned: false },
  { bookIndex: 12, studentOffset: 33, issuedDays: -6, dueDays: 8, returned: false },
  { bookIndex: 14, studentOffset: 120, issuedDays: -21, dueDays: -3, returned: true },
  { bookIndex: 15, studentOffset: 171, issuedDays: -11, dueDays: 3, returned: false },
  { bookIndex: 16, studentOffset: 55, issuedDays: -35, dueDays: -21, returned: false },
  { bookIndex: 17, studentOffset: 239, issuedDays: -2, dueDays: 12, returned: false },
];

const issues: BookIssue[] = issueStates.map((state, index) => {
  const student = students[(state.studentOffset + 3) % students.length];
  return {
    id: `ISS-${CURRENT_SESSION.slice(0, 4)}-${String(index + 1).padStart(3, "0")}`,
    bookId: books[state.bookIndex].id,
    studentId: student.id,
    issueDate: dateOffset(state.issuedDays),
    dueDate: dateOffset(state.dueDays),
    returnDate: state.returned ? dateOffset(state.dueDays - 2) : undefined,
  };
});
for (const book of books) {
  const active = issues.filter((issue) => issue.bookId === book.id && !issue.returnDate).length;
  book.copiesAvailable = Math.max(0, book.copiesTotal - active);
}

const activities: Activity[] = [
  { id: "act-1", type: "fee", title: "Payment received", detail: "$1,840 received for INV-2026-0284 · Grade 9A", time: "8 min ago", actor: "Rachel Green" },
  { id: "act-2", type: "student", title: "New student admitted", detail: "Mia Chen joined Grade 4A · Admission BFIS/2026/0342", time: "32 min ago", actor: "Admissions Office" },
  { id: "act-3", type: "attendance", title: "Attendance submitted", detail: "Grade 8A marked 19 of 20 students present", time: "45 min ago", actor: "Sarah Mitchell" },
  { id: "act-4", type: "exam", title: "Exam schedule published", detail: "Winter Examinations timetable shared with 13 classes", time: "1 hr ago", actor: "Academic Office" },
  { id: "act-5", type: "teacher", title: "Staff leave approved", detail: "2-day leave approved for Liam O'Connor", time: "2 hrs ago", actor: "Anita Kapoor" },
  { id: "act-6", type: "announcement", title: "Announcement posted", detail: "Term 2 fee payment reminder sent to 210 families", time: "3 hrs ago", actor: "Accounts Office" },
];

const settings: SchoolSettings = {
  name: "Bright Future International School",
  tagline: "Nurturing curious minds. Building compassionate leaders.",
  address: "1188 Maple Avenue, Brookfield, CA 90210",
  phone: "+1 (415) 555-0100",
  email: "office@brightfuture.edu",
  website: "www.brightfuture.edu",
  principal: "Dr. Rebecca Hayes",
  currentSession: CURRENT_SESSION,
  lateFee: 25,
  currency: "USD",
  gradingScale: [
    { grade: "A+", min: 90, remark: "Outstanding" },
    { grade: "A", min: 80, remark: "Excellent" },
    { grade: "B+", min: 70, remark: "Very good" },
    { grade: "B", min: 60, remark: "Good" },
    { grade: "C", min: 50, remark: "Satisfactory" },
    { grade: "D", min: 40, remark: "Needs improvement" },
    { grade: "F", min: 0, remark: "Below expectation" },
  ],
};

const users: UserAccount[] = [
  { id: "usr-1", name: "Alex Morgan", email: "superadmin@brightfuture.edu", role: "super-admin", status: "Active", lastLogin: "Today, 08:04 AM" },
  { id: "usr-2", name: "Olivia Bennett", email: "admin@brightfuture.edu", role: "admin", status: "Active", lastLogin: "Today, 07:46 AM" },
  { id: "usr-3", name: "Sarah Mitchell", email: "sarah.mitchell@brightfuture.edu", role: "teacher", status: "Active", lastLogin: "Today, 08:12 AM" },
  { id: "usr-4", name: "Aarav Mehta", email: "student@brightfuture.edu", role: "student", status: "Active", lastLogin: "Yesterday, 06:41 PM" },
  { id: "usr-5", name: "Priya Mehta", email: "parent@brightfuture.edu", role: "parent", status: "Active", lastLogin: "Today, 07:31 AM" },
  { id: "usr-6", name: "Rachel Green", email: "rachel.green@brightfuture.edu", role: "admin", status: "Active", lastLogin: "Today, 07:55 AM" },
  { id: "usr-7", name: "Maya Fernandez", email: "maya.fernandez@brightfuture.edu", role: "teacher", status: "Active", lastLogin: "Yesterday, 04:22 PM" },
  { id: "usr-8", name: "Victor Santos", email: "victor.santos@brightfuture.edu", role: "admin", status: "Active", lastLogin: "2 days ago" },
  { id: "usr-9", name: "Ethan Brooks", email: "ethan.brooks@brightfuture.edu", role: "admin", status: "Suspended", lastLogin: "12 days ago" },
];

export function createSeedData(): DemoData {
  return {
    students,
    teachers,
    classes,
    subjects,
    sessions,
    timetable,
    invoices,
    feeStructures,
    attendance,
    exams,
    results,
    homework,
    materials,
    announcements,
    notifications,
    conversations,
    routes,
    vehicles,
    books,
    issues,
    activities,
    settings,
    users,
  };
}

export const DEMO_STUDENT_ID = demoStudent.id;
export const DEMO_TEACHER_ID = demoTeacher.id;
export const SCHOOL_YEAR = CURRENT_SESSION;
export { demoStudent, demoTeacher, students, teachers, classes };
