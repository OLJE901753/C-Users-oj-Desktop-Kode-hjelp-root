import { connect } from "nats";
let nc;
export async function nats() {
    if (!nc)
        nc = await connect({ servers: process.env.NATS_URL || "nats://localhost:4222" });
    return nc;
}
