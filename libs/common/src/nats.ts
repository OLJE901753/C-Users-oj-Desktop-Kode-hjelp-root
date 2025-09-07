import { connect, NatsConnection } from "nats";

let nc: NatsConnection;

export async function nats() {
  if (!nc) nc = await connect({ servers: process.env.NATS_URL || "nats://localhost:4222" });
  return nc;
}


