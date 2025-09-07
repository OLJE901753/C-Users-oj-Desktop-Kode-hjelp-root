import { Client } from "minio";
export const minio = new Client({
    endPoint: process.env.MINIO_ENDPOINT?.replace(/^https?:\/\//, "") || "localhost:9000",
    port: 9000,
    useSSL: false,
    accessKey: process.env.MINIO_ACCESS_KEY || "minio",
    secretKey: process.env.MINIO_SECRET_KEY || "minio123",
});
