export const FOOTER_COLUMNS = [
  {
    id: "product",
    title: "footer.product",
    links: [
      { label: "footer.links.pricing", page: "pricing" },
      {
        label: "footer.links.employerGuide",
        page: "employerGuide",
      },
      {
        label: "footer.links.employerRegister",
        app: "employerRegister",
      },
    ],
  },
  {
    id: "candidates",
    title: "footer.candidates",
    links: [
      {
        label: "footer.links.interviewGuide",
        page: "interview",
      },
      {
        label: "footer.links.candidateGuide",
        page: "candidateGuide",
      },
      { label: "footer.links.downloadApp", page: "download" },
      {
        label: "footer.links.candidateRegister",
        app: "candidateRegister",
      },
    ],
  },
  {
    id: "company",
    title: "footer.company",
    links: [
      { label: "footer.links.about", page: "about" },
      { label: "footer.links.blog", page: "blog" },
      { label: "footer.links.contact", page: "contact" },
    ],
  },
  {
    id: "legal",
    title: "footer.legal",
    links: [
      { label: "footer.links.terms", page: "terms" },
      { label: "footer.links.privacy", page: "privacy" },
      { label: "footer.links.refund", page: "refund" },
    ],
  },
] as const
