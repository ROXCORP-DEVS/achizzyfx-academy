import { JwtPayload } from "./middleware/auth.js";

declare module "fastify" {
  interface FastifyInstance {
    authenticateJwt: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    user: JwtPayload;
  }
}
