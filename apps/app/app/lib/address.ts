import { z } from "zod"

import { PIN_CODE } from "./company-ids"

export interface AddressValues {
  address_line: string
  address_city: string
  address_state: string
  address_pin: string
}

export type AddressMessages = Record<
  | "addressRequired"
  | "address"
  | "cityRequired"
  | "city"
  | "stateRequired"
  | "state"
  | "pinRequired"
  | "pin",
  string
>

export const addressShape = (m: AddressMessages) => {
  // the required message comes first, so an empty field never shows the "valid" one
  const filled = (required: string) => z.string().trim().min(1, required)
  return {
    address_line: filled(m.addressRequired).min(5, m.address),
    address_city: filled(m.cityRequired).min(2, m.city),
    address_state: filled(m.stateRequired).min(2, m.state),
    address_pin: filled(m.pinRequired).regex(PIN_CODE, m.pin),
  }
}

/** The API takes an address as one line: "12 MG Road, Kochi, Kerala 682001". */
export const joinAddress = (values: Partial<AddressValues>) =>
  [
    values.address_line,
    values.address_city,
    [values.address_state, values.address_pin].filter(Boolean).join(" "),
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ")
