import {
  index,
  layout,
  prefix,
  route,
  type RouteConfig,
} from "@react-router/dev/routes"

// the design lab only exists in dev
const lab =
  process.env.NODE_ENV === "production"
    ? []
    : prefix("_lab", [
        layout("lab/lab-layout.tsx", [
          index("lab/lab-index.tsx"),
          route("dashboard", "lab/dashboard.tsx"),
          route("applicants", "lab/applicants.tsx"),
          route("scorecard", "lab/scorecard.tsx"),
          route("blocks", "lab/blocks.tsx"),
        ]),
      ])

export default [
  layout("layouts/auth-layout.tsx", [
    index("routes/auth/sign-in.tsx"),
    route("employer/sign-in", "routes/auth/role-sign-in.tsx", {
      id: "sign-in-employer",
    }),
    route("candidate/sign-in", "routes/auth/role-sign-in.tsx", {
      id: "sign-in-candidate",
    }),
    route("sign-in", "routes/auth/sign-in.tsx", { id: "sign-in-alias" }),
    route("get-started", "routes/auth/get-started.tsx"),
    route("employer/register", "routes/auth/register.tsx", {
      id: "register-employer",
    }),
    route("candidate/register", "routes/auth/register.tsx", {
      id: "register-candidate",
    }),
    route("forgot-password", "routes/auth/forgot-password.tsx"),
  ]),
  layout("layouts/public-layout.tsx", [
    route("shared-scorecard/:shareId", "routes/shared-scorecard.tsx"),
  ]),
  layout("layouts/pricing-layout.tsx", [
    route("employer/pricing", "routes/employer/pricing.tsx"),
  ]),
  layout("layouts/onboarding-layout.tsx", [
    route("employer/onboarding", "routes/employer/onboarding.tsx"),
  ]),
  layout("layouts/candidate-onboarding-layout.tsx", [
    route("candidate/onboarding", "routes/candidate/onboarding.tsx"),
  ]),
  layout("layouts/employer-layout.tsx", [
    ...prefix("employer", [
      index("routes/role-home.tsx", { id: "employer-home" }),
      route("dashboard", "routes/employer/dashboard.tsx"),
      route("jobs", "routes/employer/jobs.tsx"),
      route("jobs/new", "routes/employer/post-job.tsx"),
      route("jobs/:jobId", "routes/employer/job.tsx"),
      route("jobs/:jobId/edit", "routes/employer/job.tsx", {
        id: "job-edit",
      }),
      route("jobs/:jobId/applicants", "routes/employer/applicants.tsx"),
      route("candidates", "routes/employer/candidate-pool.tsx"),
      route("find-candidates", "routes/employer/find-candidates.tsx"),
      route("candidates/unlocked", "routes/employer/unlocked.tsx"),
      route("invitations", "routes/employer/invitations.tsx"),
      route("invitations/send", "routes/employer/send-invitations.tsx"),
      route("invitations/log", "routes/employer/invitation-log.tsx"),
      route(
        "invitations/templates/:templateId",
        "routes/employer/invitation-template.tsx"
      ),
      route("candidates/compare", "routes/employer/compare.tsx"),
      route("candidates/:candidateId", "routes/employer/candidate-profile.tsx"),
      route(
        "candidates/:candidateId/scorecard",
        "routes/employer/candidate-scorecard.tsx"
      ),
      route("billing", "routes/employer/billing.tsx"),
      route("invoices", "routes/employer/invoices.tsx"),
      route("team", "routes/employer/team.tsx"),
      route("shared-links", "routes/employer/shared-links.tsx"),
      route("company", "routes/employer/company.tsx"),
      route("company/edit", "routes/employer/company-edit.tsx"),
      route("assistant", "routes/employer/assistant.tsx"),
      route("*", "routes/not-found.tsx", { id: "employer-not-found" }),
    ]),
  ]),
  layout("layouts/candidate-layout.tsx", [
    ...prefix("candidate", [
      index("routes/role-home.tsx", { id: "candidate-home" }),
      route("home", "routes/candidate/home.tsx"),
      route("jobs", "routes/candidate/find-jobs.tsx"),
      route("jobs/:jobId", "routes/candidate/job.tsx"),
      route("applications", "routes/candidate/applications.tsx"),
      route("scorecards", "routes/candidate/scorecards.tsx"),
      route("scorecards/:scorecardId", "routes/candidate/scorecard.tsx"),
      route("profile", "routes/candidate/profile.tsx"),
      route("interview-guide", "routes/candidate/interview-guide.tsx"),
      route("assistant", "routes/candidate/assistant.tsx"),
      route("*", "routes/not-found.tsx", { id: "candidate-not-found" }),
    ]),
  ]),
  ...lab,
] satisfies RouteConfig
