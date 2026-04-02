/**
 * @typedef {Object} Env
 * @property {KVNamespace} KV - 你的 KV 绑定
 * @property {D1Database} DB - 你的 D1 数据库
 * @property {string} KEY - 环境变量
 */
// // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // // //
import Home from 'index.html';
export default {
    /**
     * @param {Request} request
     * @param {Env} env
     * @param {ExecutionContext} ctx
     */
    async fetch(request, env, ctx) {
        return handleRequest(request, env, ctx);
    },
}

/**
 * @param {Request} request
 * @param {Env} env
 * @param {ExecutionContext} ctx
 */
async function handleRequest(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/") {
        return handlePageRequest(request, env, ctx);
    }
    if (url.pathname === "/api") {
        return handleApiRequest(request, env, ctx);
    }
    return new Response("Not Found", { status: 404 });
}

/**
 * @param {Request} request
 * @param {Env} env
 * @param {ExecutionContext} ctx
 */
async function handlePageRequest(request, env, ctx) {
    const html = Home;
    return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=UTF-8' } })
}

/**
 * 
 * @param {Request} request 
 * @param {Env} env 
 * @param {ExecutionContext} ctx 
 */
async function handleApiRequest(request, env, ctx) {
    const tk = Number(request.headers.get('X-Api-Token'));
    if (!tk) return new Response("Missing X-Api-Token header", { status: 400 });
    const now = Date.now();
    if (now - tk > 5000) return new Response("Token expired", { status: 401 });
    /**
     * @type {{name?:string,email?:string, key?:string, id?:string, token?:string}[]}
     */
    const account = typeof env.KEY === 'object' ? env.KEY || [] : JSON.parse(env.KEY || '[]');
    const q = new URL(request.url).searchParams.get("q");
    if (!q) return new Response("Missing query param", { status: 400 });
    if (q === "all") return getAll(account);
    const int = Number(q);
    if (!Number.isNaN(int)) return getOne(account, int);
    return new Response("Invalid query param", { status: 400 });
}

/**
 * @param {{name?:string,email?:string, key?:string, id?:string, token?:string}[]} account
 */
async function getAll(account) {
    const r = [];
    const promise = account.map((item, index) => getByIndex(account, index));
    await Promise.all(promise).then(result => {
        result.forEach(item => {
            r.push(item);
        });
    });
    return new Response(JSON.stringify(r), { status: 200, headers: { 'Content-Type': 'application/json; charset=UTF-8' } })
}

/**
 * @param {{name?:string,email?:string, key?:string, id?:string, token?:string}[]} account
 * @param {number} index
 */
async function getOne(account, index) {
    const r = await getByIndex(account, index);
    return new Response(JSON.stringify(r), { status: 200, headers: { 'Content-Type': 'application/json; charset=UTF-8' } })
}

/**
 * @param {{name?:string,email?:string, key?:string, id?:string, token?:string}[]} account
 * @param {number} index
 */
async function getByIndex(account, index) {
    const { name, email, key, id, token } = account[index];
    const UpdateTime = Date.now();
    const r = await getCloudflareUsage(email, key, id, token);
    return { index, name, UpdateTime, ...r };
}

// 获取Cloudflare的用量
async function getCloudflareUsage(Email, GlobalAPIKey, AccountID, APIToken) {
    const API = "https://api.cloudflare.com/client/v4";
    const sum = (a) => a?.reduce((t, i) => t + (i?.sum?.requests || 0), 0) || 0;
    const cfg = { "Content-Type": "application/json" };

    try {
        if (!AccountID && (!Email || !GlobalAPIKey)) return { success: false, pages: 0, workers: 0, total: 0, max: 100000, error: "未找到账户" };

        if (!AccountID) {
            const r = await fetch(`${API}/accounts`, {
                method: "GET",
                headers: { ...cfg, "X-AUTH-EMAIL": Email, "X-AUTH-KEY": GlobalAPIKey }
            });
            if (!r.ok) throw new Error(`账户获取失败: ${r.status}`);
            const d = await r.json();
            if (!d?.result?.length) throw new Error("未找到账户");
            const idx = d.result.findIndex(a => a.name?.toLowerCase().startsWith(Email.toLowerCase()));
            AccountID = d.result[idx >= 0 ? idx : 0]?.id;
        }

        const now = new Date();
        now.setUTCHours(0, 0, 0, 0);
        const hdr = APIToken ? { ...cfg, "Authorization": `Bearer ${APIToken}` } : { ...cfg, "X-AUTH-EMAIL": Email, "X-AUTH-KEY": GlobalAPIKey };

        const res = await fetch(`${API}/graphql`, {
            method: "POST",
            headers: hdr,
            body: JSON.stringify({
                query: `query getBillingMetrics($AccountID: String!, $filter: AccountWorkersInvocationsAdaptiveFilter_InputObject) {
                    viewer { accounts(filter: {accountTag: $AccountID}) {
                        pagesFunctionsInvocationsAdaptiveGroups(limit: 1000, filter: $filter) { sum { requests } }
                        workersInvocationsAdaptive(limit: 10000, filter: $filter) { sum { requests } }
                    } }
                }`,
                variables: { AccountID, filter: { datetime_geq: now.toISOString(), datetime_leq: new Date().toISOString() } }
            })
        });

        if (!res.ok) throw new Error(`查询失败: ${res.status}`);
        const result = await res.json();
        if (result.errors?.length) throw new Error(result.errors[0].message);

        const acc = result?.data?.viewer?.accounts?.[0];
        if (!acc) throw new Error("未找到账户数据");

        const pages = sum(acc.pagesFunctionsInvocationsAdaptiveGroups);
        const workers = sum(acc.workersInvocationsAdaptive);
        const total = pages + workers;
        const max = 100000;
        console.log(`统计结果 - Pages: ${pages}, Workers: ${workers}, 总计: ${total}, 上限: 100000`);
        return { success: true, pages, workers, total, max, AccountID };

    } catch (error) {
        console.error('获取使用量错误:', error.message);
        return { success: false, pages: 0, workers: 0, total: 0, max: 100000, error: error.message };
    }
}

async function generalPage() {
    return `
        <div class="account"> 
        </div>
    `
}