/**
 * AstraOS repository Worker.
 *
 * - GET /objects/...  -> package archives from R2 (no 25 MiB asset limit)
 * - GET /*            -> static repository files from the assets directory
 * - POST /deploy      -> GitHub webhook triggering a Cloudflare Pages deployment
 */

const json = (body, status = 200) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function verifyGitHubSignature(payload, signature, secret) {
  if (!signature || !signature.startsWith("sha256=") || !secret) return false;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["verify"],
  );
  return crypto.subtle.verify(
    "HMAC", key, hexToBytes(signature.slice(7)),
    new TextEncoder().encode(payload),
  );
}

async function handleDeploy(request, env) {
  if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
  const payload = await request.text();
  if (!await verifyGitHubSignature(payload, request.headers.get("X-Hub-Signature-256"), env.GITHUB_WEBHOOK_SECRET)) {
    return json({ error: "invalid webhook signature" }, 401);
  }
  let event;
  try { event = JSON.parse(payload); } catch { return json({ error: "invalid JSON" }, 400); }
  if (event.ref !== "refs/heads/main") {
    return json({ ok: true, skipped: "not a push to main" });
  }
  const { CLOUDFLARE_ACCOUNT_ID: account, PAGES_PROJECT: project, CLOUDFLARE_API_TOKEN: token } = env;
  if (!account || !project || !token) return json({ error: "missing deployment config" }, 500);
  const resp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${project}/deployments`,
    { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ branch: "main" }) },
  );
  const result = await resp.json().catch(() => ({}));
  if (!resp.ok || result.success === false) return json({ error: "Pages deployment failed", details: result }, 502);
  return json({ ok: true, deployment: result.result?.id ?? null });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/deploy") return handleDeploy(request, env);
    if (url.pathname.startsWith("/objects/")) {
      const key = url.pathname.slice(1);
      const obj = await env.REPO.get(key);
      if (!obj) return new Response("not found", { status: 404 });
      return new Response(obj.body, {
        headers: {
          "content-type": "application/octet-stream",
          "cache-control": "public, max-age=31536000, immutable",
          "content-length": String(obj.size),
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
