// Names and addresses stay as registered in every locale, so they live here and not in the catalogs.
const STREET =
  "3rd Floor, 306, Asian Sun City Commercial, behind AMB Cinemas, Kondapur, Forest Dept Colony, Gachibowli, Kondapur"
const CITY = "Hyderabad"
const REGION = "Telangana"
const POSTAL_CODE = "500084"

export const COMPANY = {
  legalName: "Stepupmark Marketing Innovation Private Limited",
  founded: "2024",
  street: STREET,
  city: CITY,
  region: REGION,
  postalCode: POSTAL_CODE,
  address: `${STREET}, ${CITY}, ${REGION} ${POSTAL_CODE}`,
  phone: { label: "+91 93467 08639", value: "+919346708639" },
  founder: {
    name: "Prathyusha Galidevara",
    jobTitle: "Founder & CEO",
    url: "https://www.linkedin.com/in/prathyusha-galidevara-222444317/",
  },
} as const
