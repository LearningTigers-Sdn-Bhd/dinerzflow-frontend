import configuration from "../../content-collections.ts";
import { GetTypeByName } from "@content-collections/core";

export type Disclosure = GetTypeByName<typeof configuration, "disclosures">;
export declare const allDisclosures: Array<Disclosure>;

export {};
