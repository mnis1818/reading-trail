// Makes the one-tap connect link for a family's sync settings (see core/sync.js). Keep the link private:
// it holds the sync code. Usage: node scripts/connect-link.mjs <supabase-url> <anon-key> <sync-code> [app-url]
const [url, key, code, app = 'https://mnis1818.github.io/reading-trail/'] = process.argv.slice(2);
if (!url || !key || !code) { console.error('usage: node scripts/connect-link.mjs <supabase-url> <anon-key> <sync-code> [app-url]'); process.exit(1); }
console.log(`${app}#sync=${Buffer.from(JSON.stringify({ u: url, k: key, c: code })).toString('base64url')}`);
