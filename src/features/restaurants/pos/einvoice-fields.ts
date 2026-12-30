import type { FieldConfig } from "./modals/form-modal";

/** State codes of LHDN. */
const STATES = [
	{ value: "01", label: "Johor" },
	{ value: "02", label: "Kedah" },
	{ value: "03", label: "Kelantan" },
	{ value: "04", label: "Melaka" },
	{ value: "05", label: "Negeri Sembilan" },
	{ value: "06", label: "Pahang" },
	{ value: "07", label: "Pulau Pinang" },
	{ value: "08", label: "Perak" },
	{ value: "09", label: "Perlis" },
	{ value: "10", label: "Selangor" },
	{ value: "11", label: "Terengganu" },
	{ value: "12", label: "Sabah" },
	{ value: "13", label: "Sarawak" },
	{ value: "14", label: "Kuala Lumpur" },
	{ value: "15", label: "Labuan" },
	{ value: "16", label: "Putrajaya" },
	{ value: "17", label: "Outside Malaysia" },
];

const ADDRESS_FIELDS: FieldConfig[] = [
	{ name: "email", label: "Email", type: "email" },
	{ name: "phone", label: "Phone", type: "tel", placeholder: "012 345 6789" },
	{ name: "address", label: "Address" },
	{ name: "city", label: "City" },
	{ name: "postcode", label: "Postcode" },
	{ name: "state_code", label: "State", options: STATES },
];

export const BUYER_FIELDS: FieldConfig[] = [
	{ name: "name", label: "Name, as in the ID or SSM record" },
	{ name: "tin", label: "Tax number (TIN)", placeholder: "IG12345678901" },
	{
		name: "id_type",
		label: "ID type",
		options: [
			{ value: "NRIC", label: "MyKad (NRIC)" },
			{ value: "BRN", label: "Business registration" },
			{ value: "PASSPORT", label: "Passport" },
			{ value: "ARMY", label: "Army ID" },
		],
	},
	{ name: "id_value", label: "ID number" },
	{ name: "sst_number", label: "SST number", optional: true },
	...ADDRESS_FIELDS,
	{
		name: "country_code",
		label: "Country code (3 letters)",
		defaultValue: "MYS",
	},
];

export const PROFILE_FIELDS: FieldConfig[] = [
	{
		name: "environment",
		label: "LHDN system",
		options: [
			{ value: "sandbox", label: "Sandbox (test, not legal)" },
			{ value: "production", label: "Production (real)" },
		],
	},
	{ name: "client_id", label: "MyInvois Client ID" },
	{
		name: "client_secret",
		label: "MyInvois Client Secret",
		type: "password",
		optional: true,
	},
	{ name: "legal_name", label: "Registered business name" },
	{ name: "tin", label: "Tax number (TIN)", placeholder: "C12345678900" },
	{ name: "registration_number", label: "Business registration number (SSM)" },
	{ name: "sst_number", label: "SST number", optional: true },
	{ name: "msic_code", label: "MSIC code", placeholder: "56101" },
	{
		name: "business_activity",
		label: "Business activity",
		placeholder: "Restaurants",
	},
	...ADDRESS_FIELDS,
];
