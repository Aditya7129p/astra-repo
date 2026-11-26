/**
 * AstraOS repository Worker.
 *
 * - GET  /*            -> static repository files (astra-index.json, objects/…)
 * - POST /deploy       -> GitHub webhook; triggers a Cloudflare Pages deployment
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
  if (!signature || !signature.startsWith("sha256=")) return false;
  if (!secret) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  return crypto.subtle.verify(
    "HMAC",
    key,
    hexToBytes(signature.slice(7)),
    new TextEncoder().encode(payload),
  );
}

async function handleDeploy(request, env) {
  if (request.method !== "POST") {
    return json({ error: "method not allowed" }, 405);
  }

  const payload = await request.text();
  const signature = request.headers.get("X-Hub-Signature-256");
  const valid = await verifyGitHubSignature(
    payload,
    signature,
    env.GITHUB_WEBHOOK_SECRET,
  );
  if (!valid) {
    return json({ error: "invalid webhook signature" }, 401);
  }

  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return json({ error: "invalid JSON payload" }, 400);
  }

  if (event.ref !== "refs/heads/main") {
    return json({ ok: true, skipped: "not a push to main", ref: event.ref ?? null });
  }

  const account = env.CLOUDFLARE_ACCOUNT_ID;
  const project = env.PAGES_PROJECT;
  const token = env.CLOUDFLARE_API_TOKEN;
  if (!account || !project || !token) {
    return json(
      { error: "missing Cloudflare deployment configuration" },
      500,
    );
  }

  const resp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${project}/deployments`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ branch: "main" }),
    },
  );
  const result = await resp.json().catch(() => ({}));
  if (!resp.ok || result.success === false) {
    return json(
      { error: "Cloudflare Pages deployment failed", details: result },
      502,
    );
  }
  return json({
    ok: true,
    deployment: result.result?.id ?? null,
    branch: "main",
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/deploy") {
      return handleDeploy(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
