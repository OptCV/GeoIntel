import { SQL } from "bun";

const password = Bun.env.GEOINTEL_API_PASSWORD;
if (!password) {
  throw new Error("Set GEOINTEL_API_PASSWORD in apps/api/.env");
}

const db = new SQL({
  adapter: "postgres",
  hostname: "127.0.0.1",
  port: 55432,
  database: "geointel",
  username: "geointel_api",
  password,
  connectionTimeout: 3,
});

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 3001,
  routes: {
    "/api/v1/health": {
      GET: async () => {
        try {
          const [row] = await db`
            SELECT current_database() AS database,
                   PostGIS_Lib_Version() AS postgis
          `;

          return Response.json({
            status: "ready",
            database: row.database,
            postgis: row.postgis,
          });
        } catch (error) {
          console.error("Database readiness query failed", error);
          return Response.json({ status: "unavailable" }, { status: 503 });
        }
      },
    },
  },
  fetch() {
    return new Response("Not found", { status: 404 });
  },
});

console.log(`GeoIntel API listening at ${server.url}`);
