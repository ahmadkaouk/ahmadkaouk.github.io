// Relays Umami visitor stats through an address that ad blockers don't list (they block umami.is outright).
// The pages load the tracker from /p/s.js and, with data-host-url set to this Worker's /p, send hits to /p/api/send,
// which go on to Umami Cloud with the visitor's own IP so each visitor stays a separate session with the right country.
const SCRIPT = "https://cloud.umami.is/script.js";
const SEND = "https://gateway.umami.is/api/send";
const SITE = "https://ahmadkaouk.com";

const cors = {
    "Access-Control-Allow-Origin": SITE,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-umami-website-id, x-umami-hostname, x-umami-cache",
    "Access-Control-Max-Age": "86400",
};

export default {
    async fetch(request) {
        const { pathname } = new URL(request.url);

        if (pathname === "/p/s.js") {
            const res = await fetch(SCRIPT, { cf: { cacheTtl: 3600, cacheEverything: true } });
            return new Response(res.body, {
                status: res.status,
                headers: { "Content-Type": "application/javascript", "Cache-Control": "public, max-age=3600" },
            });
        }

        if (pathname === "/p/api/send") {
            if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
            // Only the live site may send, so nobody else can spend this Worker's free requests.
            if (request.method !== "POST" || request.headers.get("Origin") !== SITE) {
                return new Response(null, { status: 403 });
            }
            // Umami Cloud reads the visitor's IP from x-umami-client-ip; it ignores X-Forwarded-For.
            const headers = new Headers({
                "Content-Type": "application/json",
                "User-Agent": request.headers.get("User-Agent") ?? "",
                "x-umami-client-ip": request.headers.get("CF-Connecting-IP") ?? "",
            });
            for (const name of ["x-umami-website-id", "x-umami-hostname", "x-umami-cache"]) {
                const value = request.headers.get(name);
                if (value) headers.set(name, value);
            }
            const res = await fetch(SEND, { method: "POST", headers, body: request.body });
            return new Response(res.body, { status: res.status, headers: { ...cors, "Content-Type": "application/json" } });
        }

        return new Response(null, { status: 404 });
    },
};
