import express from 'express';
import {createRemoteJWKSet,jwtVerify} from 'jose';
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {makeServer} from './tools.mjs';
const {MCP_RESOURCE_URL:resource,OIDC_ISSUER:issuer,OIDC_JWKS_URL:jwksUrl,OWNER_SUBJECT:owner}=process.env;
function https(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash;}catch{return false;}}
if(!https(resource)||new URL(resource).pathname!=='/mcp'||!https(issuer)||!https(jwksUrl)||!owner)throw Error('Configure HTTPS resource, OIDC issuer, JWKS URL and exact owner subject before remote start');
if(new URL(issuer).origin!==new URL(jwksUrl).origin)throw Error('JWKS and issuer must use same origin');
const jwks=createRemoteJWKSet(new URL(jwksUrl));
const app=express();app.disable('x-powered-by');
app.use((req,res,next)=>{res.set('Cache-Control','no-store');res.set('X-Content-Type-Options','nosniff');next();});
const metadata=new URL('/.well-known/oauth-protected-resource/mcp',resource).href;
const discovery={resource,authorization_servers:[issuer],scopes_supported:['inspiration:read'],bearer_methods_supported:['header']};
app.get(['/.well-known/oauth-protected-resource','/.well-known/oauth-protected-resource/mcp'],(_req,res)=>res.json(discovery));
app.get('/',(_req,res)=>res.json({status:'ok',service:'hexley-inspiration',version:'0.1.0'}));
async function auth(req,res,next){
 const token=/^Bearer ([^\s]+)$/i.exec(req.headers.authorization||'')?.[1];
 try{if(!token||token.length>16000)throw Error();const {payload}=await jwtVerify(token,jwks,{issuer,audience:resource,algorithms:['RS256'],requiredClaims:['exp','sub']});if(payload.sub!==owner)throw Error();if(!String(payload.scope||'').split(' ').includes('inspiration:read')){res.set('WWW-Authenticate','Bearer error="insufficient_scope", scope="inspiration:read"');return res.sendStatus(403);}next();}
 catch{res.set('WWW-Authenticate','Bearer resource_metadata="'+metadata+'"');res.sendStatus(401);}
}
app.post('/mcp',auth,express.json({limit:'64kb'}),async(req,res)=>{
 const server=makeServer();const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
 res.on('close',()=>{void transport.close();void server.close();});
 try{await server.connect(transport);await transport.handleRequest(req,res,req.body);}catch{if(!res.headersSent)res.status(500).json({jsonrpc:'2.0',error:{code:-32603,message:'MCP request failed'},id:null});}
});
app.all('/mcp',auth,(_req,res)=>res.sendStatus(405));
app.use((_err,_req,res,_next)=>{if(!res.headersSent)res.sendStatus(400);});
app.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.error('Hexley MCP listening locally; HTTPS tunnel required.'));
