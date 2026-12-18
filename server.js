import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { normalize } from './lib.js';

const assets = new Map([['/','index.html'],['/app.js','app.js'],['/style.css','style.css']]);
const types = {html:'text/html',js:'text/javascript',css:'text/css'};
const cache = new Map();
const regions = {
  london:[50.8,-1.5,52.2,1.3],
  newyork:[39.8,-75.3,42,-72],
  amsterdam:[51.4,3.6,53.2,6.4]
};
const refreshMs = 5 * 60 * 1000;
let token = null;
async function accessToken() {
  if (!process.env.OPENSKY_CLIENT_ID || !process.env.OPENSKY_CLIENT_SECRET) return null;
  if (token && token.until > Date.now()) return token.value;
  const response = await fetch('https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token',{
    method:'POST', body:new URLSearchParams({grant_type:'client_credentials',client_id:process.env.OPENSKY_CLIENT_ID,client_secret:process.env.OPENSKY_CLIENT_SECRET}),
    signal:AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error('OpenSky sign-in failed');
  const data = await response.json();
  token = {value:data.access_token,until:Date.now()+Math.max(0,(data.expires_in-60))*1000};
  return token.value;
}
async function getFlights(region) {
  let entry = cache.get(region);
  if (entry?.pending) return entry.pending;
  if (entry && entry.until > Date.now()) {
    if (entry.error) throw new Error(entry.error);
    return entry.data;
  }
  const pending = (async()=>{
    try {
      const [a,b,c,d] = regions[region];
      const url = new URL('https://opensky-network.org/api/states/all');
      url.search = new URLSearchParams({lamin:a,lomin:b,lamax:c,lomax:d});
      const token = await accessToken();
      const response = await fetch(url,{headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(20000)});
      if (!response.ok) {
        const retry = Number(response.headers.get('X-Rate-Limit-Retry-After-Seconds') || 0);
        if (response.status === 429) {
          const error = 'OpenSky quota reached. Try again later or use demo mode.';
          cache.set(region,{error,until:Date.now()+Math.max(refreshMs,retry*1000)});
          throw new Error(error);
        }
        throw new Error('OpenSky returned '+response.status);
      }
      const raw = await response.json();
      const data = {updated:raw.time*1000,flights:normalize(raw.states || [])};
      cache.set(region,{data,until:Date.now()+refreshMs});
      return data;
    } catch (error) {
      if (!cache.get(region)?.error) cache.set(region,{error:error.message,until:Date.now()+30000});
      throw error;
    }
  })();
  cache.set(region,{pending});
  return pending;
}
http.createServer(async(req,res)=>{
  const url = new URL(req.url,'http://localhost');
  if (url.pathname === '/api/flights') {
    const region = url.searchParams.get('region') || 'london';
    if (!Object.hasOwn(regions,region)) {res.writeHead(400);res.end('Unknown region');return;}
    try {
      const data = await getFlights(region);
      res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data));
    } catch(error) {
      res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:error.message}));
    }
    return;
  }
  const asset = assets.get(url.pathname);
  if (!asset) {res.writeHead(404);res.end();return;}
  try {
    const data = await readFile(new URL('./public/'+asset,import.meta.url));
    res.writeHead(200,{'Content-Type':types[asset.split('.').pop()]+'; charset=utf-8'});res.end(data);
  } catch {res.writeHead(500);res.end('Unable to load page');}
}).listen(process.env.PORT || 3000,()=>console.log('Skywindow is running on port '+(process.env.PORT || 3000)));