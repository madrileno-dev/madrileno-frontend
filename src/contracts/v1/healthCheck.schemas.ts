import { z } from "zod";

export const healthCheckDtoSchema = z.object({
        "apiVersion": z.string(),
        "environment": z.enum(["Dev","Prod","Staging","Test"]),
        "name": z.string(),
        "version": z.string()});
export type HealthCheckDto = z.infer<typeof healthCheckDtoSchema>;

export const readinessDtoSchema = z.object({
        "status": z.enum(["Disabled","Down","Up"])});
export type ReadinessDto = z.infer<typeof readinessDtoSchema>;
