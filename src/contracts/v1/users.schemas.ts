import { z } from "zod";

export const openObligationsExtensionErrorSchema = z.object({
        "detail": z.string().describe("Human-readable explanation").nullish(),
        "instance": z.string().describe("URI reference identifying the specific occurrence").nullish(),
        "obligations": z.array(z.string().describe("Kebab-case code of something still open. New codes can appear, so show a general message for an unknown one")),
        "status": z.number().int().describe("HTTP status code"),
        "title": z.string().describe("Short human-readable summary"),
        "type": z.string().describe("A URI reference identifying the problem type")}).describe("RFC 9457 Problem Details error response");
export type OpenObligationsExtensionError = z.infer<typeof openObligationsExtensionErrorSchema>;

export const userDtoSchema = z.object({
        "avatarUrl": z.string().nullish(),
        "emailAddress": z.string().nullish(),
        "emailVerified": z.boolean(),
        "fullName": z.string().nullish(),
        "id": z.uuid()});
export type UserDto = z.infer<typeof userDtoSchema>;
