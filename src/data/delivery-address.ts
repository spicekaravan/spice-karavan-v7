export const deliveryFields = [
  { name: "firstName", label: "First name", maxLength: 120 },
  { name: "lastName", label: "Last name", maxLength: 120 },
  { name: "streetAddress", label: "Street address", maxLength: 120 },
  { name: "unit", label: "Apartment or unit (optional)", maxLength: 120 },
  { name: "city", label: "City", maxLength: 120 },
  { name: "country", label: "Country", maxLength: 2 },
  { name: "region", label: "Province or state", maxLength: 120 },
  { name: "postalCode", label: "Postal or ZIP code", maxLength: 16 },
] as const;

export type DeliveryField = (typeof deliveryFields)[number]["name"];
export type DeliveryAddress = Record<DeliveryField, string>;
type DeliveryErrors = Partial<Record<DeliveryField, string>>;

export const emptyDeliveryAddress: DeliveryAddress = {
  firstName: "", lastName: "", streetAddress: "", unit: "", city: "",
  country: "CA", region: "", postalCode: "",
};

// ISO 3166-1 alpha-2 codes from the public-domain tz database.
const countryCodes = new Set(`AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ
DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU
ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ
LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY
QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ
VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW`.split(/\s+/));

const regionNames = new Intl.DisplayNames("en-CA", { type: "region" });
export const deliveryCountries = Array.from(countryCodes, code => ({ code, name: regionNames.of(code) ?? code }))
  .sort((first, second) => first.name.localeCompare(second.name, "en-CA"));

const canadaRegions = Object.entries({
  AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick",
  NL: "Newfoundland and Labrador", NT: "Northwest Territories", NS: "Nova Scotia",
  NU: "Nunavut", ON: "Ontario", PE: "Prince Edward Island", QC: "Quebec",
  SK: "Saskatchewan", YT: "Yukon",
});

const usRegions = Object.entries({
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon",
  PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
  AS: "American Samoa", FM: "Federated States of Micronesia", GU: "Guam", MH: "Marshall Islands",
  MP: "Northern Mariana Islands", PW: "Palau", PR: "Puerto Rico", VI: "U.S. Virgin Islands",
  AA: "Armed Forces Americas", AE: "Armed Forces Europe", AP: "Armed Forces Pacific",
});

export function getDeliveryRegions(country: string) {
  if (country === "CA") return canadaRegions;
  if (country === "US") return usRegions;
}

export function isDeliveryFieldRequired(name: DeliveryField, country: string) {
  if (name === "unit") return false;
  if (name === "region" || name === "postalCode") return country === "CA" || country === "US";
  return true;
}

const controlCharacters = /[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u;
const nameCharacters = /^[\p{L}\p{M}\u200C\u200D .·'’‐‑-]+$/u;
const addressCharacters = /^[\p{L}\p{M}\p{N}\u200C\u200D .,'’#&/()‐‑-]+$/u;
const hasLetter = /\p{L}/u;
const hasLetterOrNumber = /[\p{L}\p{N}]/u;
const canadianPostalCode = /^[ABCEGHJ-NPRSTVXY][0-9][ABCEGHJ-NPRSTV-Z] ?[0-9][ABCEGHJ-NPRSTV-Z][0-9]$/i;
const usZipCode = /^[0-9]{5}(?:[- ]?[0-9]{4})?$/;
const internationalPostalCode = /^[\p{L}\p{N}]+(?:[ -][\p{L}\p{N}]+)*$/u;

export function validateDeliveryAddress(input: Partial<Record<DeliveryField, unknown>>) {
  const address = { ...emptyDeliveryAddress, country: "" };
  const errors: DeliveryErrors = {};
  const country = typeof input.country === "string" && countryCodes.has(input.country) ? input.country : "";
  const regions = getDeliveryRegions(country);

  for (const { name, label, maxLength } of deliveryFields) {
    const raw = input[name] ?? "";
    if (typeof raw !== "string" || raw.length > maxLength) {
      errors[name] = `Use ${maxLength} characters or fewer.`;
      continue;
    }
    if (controlCharacters.test(raw)) {
      errors[name] = "Use a single line without control characters.";
      continue;
    }

    const value = raw.normalize("NFC").replace(/\p{Zs}+/gu, " ").trim();
    address[name] = value;
    if (!value) {
      if (isDeliveryFieldRequired(name, country)) {
        errors[name] = name === "region" ? "Select a province or state." : `${label} is required.`;
      }
      continue;
    }

    switch (name) {
      case "firstName":
      case "lastName":
        if (!nameCharacters.test(value) || !hasLetter.test(value)) {
          errors[name] = "Use letters, spaces, apostrophes, hyphens or periods.";
        }
        break;
      case "streetAddress":
      case "unit":
        if (!addressCharacters.test(value) || !hasLetterOrNumber.test(value)) {
          errors[name] = "Use letters, numbers, spaces and address punctuation such as #, / or hyphens.";
        }
        break;
      case "city":
        if (!addressCharacters.test(value) || !hasLetter.test(value)) {
          errors[name] = "Enter a city name using letters and ordinary address punctuation.";
        }
        break;
      case "region":
        if (regions) {
          if (!regions.some(([code]) => code === value)) errors[name] = "Select a region for the chosen country.";
        } else if (!addressCharacters.test(value) || !hasLetterOrNumber.test(value)) {
          errors[name] = "Enter a province, state or region using letters, numbers and spaces.";
        }
        break;
      case "postalCode":
        if (country === "CA") {
          if (!canadianPostalCode.test(value)) {
            errors[name] = "Enter a Canadian postal code like T2H 2X2. The space is optional.";
          } else {
            const compact = value.replace(" ", "").toUpperCase();
            address.postalCode = `${compact.slice(0, 3)} ${compact.slice(3)}`;
          }
        } else if (country === "US") {
          if (!usZipCode.test(value)) {
            errors[name] = "Enter a 5-digit ZIP code or ZIP+4 like 12345-6789.";
          } else {
            const compact = value.replace(/[- ]/, "");
            address.postalCode = compact.length === 9 ? `${compact.slice(0, 5)}-${compact.slice(5)}` : compact;
          }
        } else if (!internationalPostalCode.test(value)) {
          errors[name] = "Use letters and numbers, with spaces or hyphens between groups.";
        }
        break;
      case "country":
        if (!country) errors[name] = "Select a country from the list.";
        break;
    }
  }

  return { address, errors };
}
