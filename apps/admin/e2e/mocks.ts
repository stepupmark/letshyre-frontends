import { readFileSync } from "node:fs"
import type { Route } from "@playwright/test"

import { API, CREDIT, reply, type Handlers } from "./fixtures"

const page = <T>(results: T[], count = results.length) => ({
  success: true,
  data: {
    count,
    total_pages: Math.max(1, Math.ceil(count / 10)),
    current_page: 1,
    results,
  },
})

const PNG = readFileSync(new URL("../public/icon.png", import.meta.url))
const document = (name: string) => `${API}/media/kyc/${name}.png`

const CANDIDATE = {
  id: 7,
  name: "Asha Rao",
  email: "asha.rao@example.com",
  phone_number: "+91 90000 00007",
  is_profile_complete: true,
  profile_completion_score: 90,
  location: "Pune",
  preferred_industry: "Finance",
  gender: "Female",
  created_at: "2026-11-02T10:00:00Z",
}

const CANDIDATES = [
  CANDIDATE,
  {
    ...CANDIDATE,
    id: 8,
    name: "Vikram Iyer",
    email: "vikram.iyer@example.com",
    phone_number: "+91 90000 00008",
    is_profile_complete: false,
    profile_completion_score: 45,
    location: "Bengaluru",
    preferred_industry: "IT / Software Development",
    gender: "Male",
    created_at: "2026-11-28T08:30:00Z",
  },
  {
    ...CANDIDATE,
    id: 9,
    name: "Meera Krishnan",
    email: "meera.krishnan@example.com",
    phone_number: null,
    profile_completion_score: 70,
    location: "Chennai",
    preferred_industry: "Healthcare",
    created_at: "2026-10-14T12:00:00Z",
  },
]

export const KYC = {
  id: 11,
  employer: 3,
  company_name: "Northwind Logistics",
  company_logo: null,
  company_website: "https://northwind.example.com",
  website_url: "https://northwind.example.com",
  company_description:
    "Freight forwarding and warehousing across western India.",
  company_industry: "Logistics & Supply Chain",
  kyc_document_type: null,
  udyam_number: null,
  company_registration_number: "U63030MH2019PTC123456",
  gst_number: "27AABCN1234F1Z5",
  pan_number: "AABCN1234F",
  company_address: "Plot 14, MIDC Bhosari, Pune 411026",
  official_email: "hr@northwind.example.com",
  linkedin_url: "https://www.linkedin.com/company/northwind-example",
  verified_by: null,
  verification_remarks: null,
  kyc_status: "Pending",
  created_at: "2026-11-27T09:15:00Z",
  registration_certificate: document("registration"),
  gst_certificate: document("gst"),
  address_proof: document("address"),
  authorized_id_proof: document("id"),
  bank_proof: null,
}

const KYCS = [
  KYC,
  {
    ...KYC,
    id: 12,
    employer: 4,
    company_name: "Saffron Health",
    company_industry: "Healthcare",
    official_email: "admin@saffronhealth.example.com",
    created_at: "2026-11-25T14:00:00Z",
    kyc_document_type: "udyam",
    udyam_number: "UDYAM-KA-03-0004521",
    company_registration_number: null,
    gst_number: null,
    pan_number: null,
    registration_certificate: null,
    gst_certificate: null,
  },
]

const EMPLOYER = {
  id: 3,
  user_name: "Rohan Mehta",
  email: "rohan@northwind.example.com",
  phone_number: "+91 98200 00003",
  role: "Employer",
  job_posts: 4,
  total_jobs_posted: 4,
  open_jobs_posted: 2,
  employer_kyc: KYC,
}

const EMPLOYER_ROW = {
  id: 3,
  name: "Rohan Mehta",
  email: "rohan@northwind.example.com",
  company_name: "Northwind Logistics",
  kyc_status: "Pending",
  total_jobs_posted: 4,
  open_jobs_posted: 2,
  created_at: "2026-11-27T09:00:00Z",
}

const EMPLOYERS = [
  EMPLOYER_ROW,
  {
    ...EMPLOYER_ROW,
    id: 4,
    name: "Divya Nair",
    email: "divya@saffronhealth.example.com",
    company_name: "Saffron Health",
    kyc_status: "Verified",
    total_jobs_posted: 1,
    open_jobs_posted: 1,
  },
  {
    ...EMPLOYER_ROW,
    id: 5,
    name: "Arjun Shah",
    email: "arjun@example.com",
    company_name: null,
    total_jobs_posted: 0,
    open_jobs_posted: 0,
  },
]

const JOB = {
  id: 21,
  title: "Warehouse operations lead",
  company_name: "Northwind Logistics",
  employer_name: "Rohan Mehta",
  applications_count: 38,
  employment_type: "full_time",
  industry_type: "Logistics & Supply Chain",
  created_at: "2026-11-26T11:00:00Z",
  status: "Open",
}

const JOBS = [
  JOB,
  {
    ...JOB,
    id: 22,
    title: "Staff nurse, ICU",
    company_name: "Saffron Health",
    employer_name: "Divya Nair",
    applications_count: 112,
    industry_type: "Healthcare",
    created_at: "2026-11-20T09:00:00Z",
  },
  {
    ...JOB,
    id: 23,
    title: "Fleet dispatcher (night shift)",
    applications_count: 4,
    employment_type: "contract",
    created_at: "2026-11-10T09:00:00Z",
    status: "Paused",
  },
]

const JOB_DETAIL = {
  id: 21,
  title: JOB.title,
  description:
    "Run day-to-day operations for our Bhosari warehouse: inbound, storage and dispatch for 40 clients.",
  jd_file_url: null,
  responsibilities: [
    "Plan shifts for a team of 25",
    "Keep inventory accuracy above 99.5%",
  ],
  number_of_openings: 1,
  location: "Pune",
  city: "Pune",
  state: "Maharashtra",
  country: "India",
  work_mode: "on_site",
  employment_type: "full_time",
  industry_type: JOB.industry_type,
  salary_range: null,
  salary_min_lpa: 9,
  salary_max_lpa: 12,
  experience_required: null,
  experience_min_years: 5,
  experience_max_years: 8,
  skills_required: ["WMS", "Team leadership", "Inventory control"],
  minimum_education: "Graduate",
  specialization: null,
  questions: ["Have you run a warehouse of more than 50,000 sq ft?"],
  keywords: ["warehouse", "operations"],
  application_deadline: "2026-12-31",
  deadline: null,
  status: "Open",
  job_posted_date: "2026-11-26",
  created_at: JOB.created_at,
}

const PAYMENTS = [
  {
    id: 101,
    employeer: "Rohan Mehta",
    employeer_id: 3,
    company: "Northwind Logistics",
    tokens_credited: 100,
    amount_paid: "5000.00",
    total_with_gst: "5900.00",
    currency: "INR",
    payment_status: "Success",
    payment_order_id: "order_PqR8sT2uVw3xYz",
    invoice_number: "INV-2026-0101",
    created_at: "2026-11-29T10:00:00Z",
  },
  {
    id: 102,
    employeer: "Divya Nair",
    employeer_id: 4,
    company: "Saffron Health",
    tokens_credited: 20,
    amount_paid: "1000.00",
    total_with_gst: "1180.00",
    currency: "INR",
    payment_status: "Created",
    payment_order_id: "order_Ab1Cd2Ef3Gh4Ij",
    invoice_number: null,
    created_at: "2026-11-28T16:20:00Z",
  },
  {
    id: 103,
    employeer: "Arjun Shah",
    employeer_id: null,
    company: null,
    tokens_credited: 10,
    amount_paid: "500.00",
    total_with_gst: "590.00",
    currency: "INR",
    payment_status: "Failed",
    payment_order_id: "order_Kl5Mn6Op7Qr8St",
    invoice_number: null,
    created_at: "2026-11-27T08:05:00Z",
  },
]

const UNLOCKS = [
  {
    employer: "Northwind Logistics",
    candidate: "7",
    candidate_name: "Asha Rao",
    candidate_email: "asha.rao@example.com",
    candidate_phone: "+91 90000 00007",
    candidate_resume: `${API}/media/resumes/asha.pdf`,
    interview: null,
    ai_overall_score: 84,
    unlocked_date: "2026-11-29T12:00:00Z",
  },
  {
    employer: "Saffron Health",
    candidate: "9",
    candidate_name: "Meera Krishnan",
    candidate_email: "meera.krishnan@example.com",
    candidate_phone: null,
    candidate_resume: null,
    interview: null,
    ai_overall_score: 58,
    unlocked_date: "2026-11-24T09:30:00Z",
  },
]

const COUPONS = [
  {
    id: 1,
    code: "WELCOME20",
    discount_type: "percentage",
    discount_value: "20",
    usage_limit: 500,
    used_count: 132,
    start_date: "2026-01-01T00:00:00Z",
    end_date: "2027-03-31T23:59:00Z",
    created_at: "2025-12-20T10:00:00Z",
  },
  {
    id: 2,
    code: "DIWALI500",
    discount_type: "flat",
    discount_value: "500",
    usage_limit: 100,
    used_count: 100,
    start_date: "2026-10-15T00:00:00Z",
    end_date: "2026-11-15T23:59:00Z",
    created_at: "2026-10-10T10:00:00Z",
  },
]

const GATEWAYS = [
  {
    id: 1,
    name: "razorpay",
    display_name: "Razorpay",
    config: {
      credentials: {
        client_id: "rzp_test_1234567890",
        client_secret: "e2e-not-a-secret",
      },
      is_sandbox: true,
    },
  },
]

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

async function dailyActivity(route: Route) {
  const days =
    Number(new URL(route.request().url()).searchParams.get("days")) || 14
  const end = Date.UTC(2026, 10, 30)
  await reply(route, {
    success: true,
    data: Array.from({ length: days }, (_, index) => ({
      date: new Date(end - (days - 1 - index) * 86_400_000)
        .toISOString()
        .slice(0, 10),
      active_count: 40 + ((index * 17) % 23),
    })),
  })
}

const image = (route: Route) =>
  route.fulfill({ status: 200, contentType: "image/png", body: PNG })

export const MOCKS: Handlers = {
  "GET /user/v1/admin/revenue/cards/": {
    success: true,
    data: {
      total_revenue: 1842500,
      today_revenue: 12500,
      weekly_revenue: 86000,
      monthly_revenue: 312000,
      total_transactions: 1204,
      avg_order_value: 1530,
      total_credits_sold: 36850,
    },
  },
  "GET /user/v1/admin/monthly/revenues/bar_graph/": {
    success: true,
    data: MONTHS.map((month, index) => ({
      month,
      revenue: 90000 + ((index * 37000) % 160000),
    })),
  },
  "GET /user/v1/admin/skills/pie-chart/": {
    success: true,
    data: [
      { skill: "Excel", count: 420, percentage: 21 },
      { skill: "Communication", count: 380, percentage: 19 },
      { skill: "Python", count: 240, percentage: 12 },
      { skill: "Sales", count: 180, percentage: 9 },
    ],
  },
  "GET /user/v1/admin/candidate/experience/pie-chart/": {
    success: true,
    data: [
      { technology: "React", count: 210, percentage: 18 },
      { technology: "Java", count: 160, percentage: 14 },
      { technology: "SAP", count: 90, percentage: 8 },
    ],
  },
  "GET /user/v1/admin/ai-interview/insights/": {
    success: true,
    data: {
      role_wise_performance: [
        { role: "Sales executive", avg_score: 72, total_candidates: 120 },
        { role: "Frontend developer", avg_score: 64, total_candidates: 86 },
        { role: "Staff nurse", avg_score: 78, total_candidates: 40 },
      ],
      pass_fail_ratio: {
        pass_count: 182,
        fail_count: 64,
        pass_percentage: 74,
        fail_percentage: 26,
      },
    },
  },
  "GET /user/v1/admin/candidates/activity-analytics/": {
    success: true,
    data: { today_active: 48, weekly_active: 312, monthly_active: 1180 },
  },
  "GET /user/v1/admin/candidates/activity/day-wise/": dailyActivity,

  "GET /user/v1/industries/list/": {
    success: true,
    data: [
      { value: "Finance", label: "Finance" },
      { value: "Healthcare", label: "Healthcare" },
    ],
  },
  "GET /user/v1/admin/candidates/": page(CANDIDATES, 2481),
  "GET /user/v1/admin/candidate/dashboard/cards/": {
    success: true,
    data: {
      total_candidates: 2481,
      today_registrations: 18,
      completed_profiles: 1630,
      in_completed_profiles: 851,
    },
  },
  "GET /user/v1/admin/candidate_profile/7/": {
    success: true,
    data: {
      ...CANDIDATE,
      profile_photo: document("id"),
      dob: "1996-04-12",
      address: "Kothrud, Pune",
      role: "Financial analyst",
      aadhar_number: "1234 5678 9012",
      education: [
        {
          institution: "Symbiosis College",
          degree: "B.Com",
          field: "Accounting",
          start_year: 2014,
          end_year: 2017,
          percentage: 82,
        },
      ],
      experience: [
        {
          company: "Ledger & Co",
          role: "Analyst",
          duration: "5 years 6 months",
          description: "Monthly close and variance reporting for 12 clients.",
        },
      ],
      projects: [],
      certifications: ["Advanced Excel", "Financial Modelling"],
      skills: ["Excel", "Tally", "Forecasting"],
      total_experience_years: "5.5",
      preferred_locations: ["Pune", "Mumbai"],
      current_ctc: "8.60",
      expected_ctc: 12,
      desired_ctc: 13,
      present_or_last_working_company: "Ledger & Co",
      resume: `${API}/media/resumes/asha.pdf`,
      updated_at: "2026-11-20T10:00:00Z",
    },
  },

  "GET /user/v1/admin/employers/": page(EMPLOYERS, 312),
  "GET /user/v1/admin/employer/cards/": {
    success: true,
    data: {
      total_employees: 312,
      today_registerations: 3,
      completed_kycs: 240,
      in_completed_kycs: 58,
      pending_kycs: 14,
      verified_kycs: 226,
    },
  },
  "GET /user/v1/admin/employer_detail/3/": { success: true, data: EMPLOYER },

  "GET /user/v1/admin_kyc_management/": page(KYCS, 14),
  "GET /user/v1/admin_kyc_management_detail/11/": { success: true, data: KYC },
  "GET /media/kyc/registration.png": image,
  "GET /media/kyc/gst.png": image,
  "GET /media/kyc/address.png": image,
  "GET /media/kyc/id.png": image,

  "GET /user/v1/admin/jobs/": page(JOBS, 64),
  "GET /user/v1/admin/jobs/dashboard/cards/": {
    success: true,
    data: {
      total_post_jobs: 640,
      today_job_posts: 6,
    },
  },
  "GET /user/v1/admin/job-detail/21": { success: true, data: JOB_DETAIL },

  "GET /user/v1/admin/unlocked_profiles/cards/": {
    success: true,
    data: {
      summary: {
        total_unlocks: 9120,
        today_unlocks: 42,
        week_unlocks: 288,
        month_unlocks: 1104,
      },
      growth: {
        today_vs_yesterday: 12,
        week_vs_last_week: -4,
        month_vs_last_month: 9,
      },
      engagement: {
        unique_employers: 184,
        unique_candidates: 3920,
        avg_ai_score: 71,
      },
      top_performer: {
        top_employer: {
          employer__user__name: "Northwind Logistics",
          total: 640,
        },
      },
    },
  },
  "GET /user/v1/admin/employer/unlocked-profiles/": page(UNLOCKS, 9120),

  "GET /payment/v1/payments/dashboard/cards/": {
    success: true,
    data: {
      total_payments: 1420,
      success_payments: 1204,
      pending_payments: 96,
      failed_payments: 120,
      repeated_customers: 210,
    },
  },
  "GET /payment/v1/employer/payments/history/": page(PAYMENTS, 1420),

  "GET /finances/v1/payment_gateway_managment/": {
    success: true,
    data: GATEWAYS,
  },
  "GET /finances/v1/credits_managment/": CREDIT,
  "GET /user/v1/admin/coupon/management/": page(COUPONS),

  "GET /commonapp/v1/admin/settings/system-config/": {
    success: true,
    data: {
      id: 1,
      maintenance_mode: false,
      mfa_required_for_admins: true,
      max_file_upload_size_mb: 25,
      api_rate_limit_per_min: 600,
      default_video_retention_days: 180,
      celery_task_default_queue: "default",
      updated_at: "2026-11-18T09:00:00Z",
    },
  },
  "GET /commonapp/v1/admin/settings/channels/": {
    id: 1,
    email_enabled: true,
    sms_enabled: true,
    push_enabled: false,
    updated_at: "2026-11-01T09:00:00Z",
  },
  "GET /commonapp/v1/admin/logs/email/": {
    count: 2,
    total_pages: 1,
    current_page: 1,
    results: [
      {
        id: 1,
        email: "asha.rao@example.com",
        otp_type: "Forgot Password",
        otp_status: "Sent",
        is_verified: true,
        created_at: "2026-11-29T10:00:00Z",
      },
      {
        id: 2,
        email: "vikram.iyer@example.com",
        otp_type: "Registration",
        otp_status: "Failed",
        is_verified: false,
        created_at: "2026-11-28T10:00:00Z",
      },
    ],
  },
}

export const ROUTES = [
  "/dashboard",
  "/dashboard/candidates",
  "/dashboard/candidates/7",
  "/dashboard/employers",
  "/dashboard/employers/3",
  "/dashboard/kyc",
  "/dashboard/kyc/11",
  "/dashboard/jobs",
  "/dashboard/jobs/21",
  "/dashboard/unlocks",
  "/dashboard/payments",
  "/dashboard/payment-gateways",
  "/dashboard/payment-gateways/new",
  "/dashboard/credits",
  "/dashboard/coupons",
  "/dashboard/coupons/new",
  "/dashboard/settings",
  "/dashboard/settings/channels",
  "/dashboard/settings/logs",
  "/dashboard/ai-interview",
  "/dashboard/matching",
  "/dashboard/notifications",
]
