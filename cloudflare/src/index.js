// 定時に GitHub Actions のワークフローを起動する（workflow_dispatch）。
// crons と起動するワークフローの対応（wrangler.toml の [triggers] と合わせる）
const JOBS = {
  "15 * * * *": "prices-hourly.yml",
  "0 18 * * *": "prices-nightly.yml",
};

async function dispatch(env, workflow) {
  const url = `https://api.github.com/repos/${env.REPO}/actions/workflows/${workflow}/dispatches`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.GH_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "fusaki-price-cron",
    },
    body: JSON.stringify({ ref: env.REF }),
  });
  if (res.status !== 204) {
    // 失敗は Cloudflare のログ（Observability）に残る
    throw new Error(`dispatch ${workflow} failed: ${res.status} ${await res.text()}`);
  }
  console.log(`dispatched ${workflow}`);
}

export default {
  async scheduled(event, env, ctx) {
    const workflow = JOBS[event.cron];
    if (!workflow) throw new Error(`unknown cron: ${event.cron}`);
    ctx.waitUntil(dispatch(env, workflow));
  },
};
