import { oc } from "@orpc/contract";
import { healthCheckDtoSchema, readinessDtoSchema } from "./healthCheck.schemas";

export const v1HealthCheck = {
  get: oc
    .route({
      method: 'GET',
      path: '/v1/health-check',
      summary: 'Returns app metadata',
      description: 'Liveness probe — does not touch dependencies',
      tags: ['Health Check'],
      successStatus: 200,
      inputStructure: 'detailed'
    })
    .output(healthCheckDtoSchema),
  readiness: {
    get: oc
      .route({
        method: 'GET',
        path: '/v1/health-check/readiness',
        summary: 'Reports whether this instance can serve requests',
        description: 'Readiness probe for load balancers and orchestrators — answers 503 when the last check of Postgres, run every couple of seconds in the background, failed or is too old. No authentication.',
        tags: ['Health Check'],
        successStatus: 200,
        inputStructure: 'detailed'
      })
      .output(readinessDtoSchema)
  }
};
