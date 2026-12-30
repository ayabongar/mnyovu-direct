// Optional production adapter foundation. Not mounted in the demo server.
// Official Meta endpoints; caller owns durable inbox/outbox, opt-in and policy checks.
import { createHmac, timingSafeEqual } from "node:crypto";

function safeEqual(a,b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const aa=Buffer.from(a),bb=Buffer.from(b);
  return aa.length===bb.length&&timingSafeEqual(aa,bb);
}
export function verifyWebhookSignature(rawBody, signature, appSecret) {
  if(!Buffer.isBuffer(rawBody)||!appSecret||typeof signature!=="string"||!/^sha256=[a-f0-9]{64}$/i.test(signature)) return false;
  const expected="sha256="+createHmac("sha256",appSecret).update(rawBody).digest("hex");
  return safeEqual(expected,signature.toLowerCase());
}
export function verifyChallenge(query, verifyToken) {
  if (!verifyToken || query["hub.mode"]!=="subscribe" || !safeEqual(query["hub.verify_token"], verifyToken) || typeof query["hub.challenge"]!=="string") return null;
  return query["hub.challenge"];
}
export function parseWebhookEvents(payload, phoneNumberId) {
  if (payload?.object!=="whatsapp_business_account"||!Array.isArray(payload.entry)) throw new Error("Unexpected webhook envelope");
  const events=[];
  for(const entry of payload.entry) for(const change of Array.isArray(entry?.changes)?entry.changes:[]) {
    const value=change?.value;
    if(change?.field!=="messages"||value?.metadata?.phone_number_id!==phoneNumberId) continue;
    for(const msg of Array.isArray(value.messages)?value.messages:[]) {
      if(typeof msg?.id!=="string"||!/^\d{8,15}$/.test(msg.from||"")) continue;
      events.push({key:"message:"+msg.id,kind:"message",providerId:msg.id,from:msg.from,type:msg.type,text:msg.type==="text"&&typeof msg.text?.body==="string"?msg.text.body:null,replyId:msg.type==="interactive"?(msg.interactive?.button_reply?.id??msg.interactive?.list_reply?.id??null):null,timestamp:msg.timestamp});
    }
    for(const status of Array.isArray(value.statuses)?value.statuses:[]) {
      if(typeof status?.id!=="string"||typeof status.status!=="string") continue;
      events.push({key:"status:"+status.id+":"+status.status+":"+String(status.timestamp??""),kind:"status",providerId:status.id,status:status.status,timestamp:status.timestamp});
    }
  }
  return events;
}
// Caller must durably accept batches and deduplicate their keys using a database unique
// constraint. If this rejects, the HTTP request must fail so Meta can retry.
export async function acceptSignedWebhook({rawBody,signature,appSecret,phoneNumberId,acceptBatch}) {
  if(!phoneNumberId||typeof acceptBatch!=="function") throw new Error("Webhook storage not configured");
  if(!verifyWebhookSignature(rawBody,signature,appSecret)) return {status:403};
  let events;
  try { events=parseWebhookEvents(JSON.parse(rawBody.toString("utf8")),phoneNumberId); } catch { return {status:400}; }
  if(events.length) await acceptBatch(events);
  return {status:200,accepted:events.length};
}
export function createCloudApiClient({accessToken,phoneNumberId,apiVersion,fetchImpl=globalThis.fetch}) {
  if(!accessToken||!/^\d+$/.test(phoneNumberId||"")||!/^v\d+\.\d+$/.test(apiVersion||"")) throw new Error("WhatsApp Cloud API configuration incomplete");
  async function send(to,body) {
    if(!/^[1-9]\d{7,14}$/.test(to||"")) throw new Error("Recipient must be in international digits-only format");
    const response=await fetchImpl("https://graph.facebook.com/"+apiVersion+"/"+phoneNumberId+"/messages",{
      method:"POST",headers:{"Authorization":"Bearer "+accessToken,"Content-Type":"application/json"},
      body:JSON.stringify({messaging_product:"whatsapp",recipient_type:"individual",to,...body}),
      signal:AbortSignal.timeout(15000)
    });
    if(!response.ok) {
      const error=new Error("WhatsApp request failed: HTTP "+response.status);
      error.status=response.status;error.retryable=response.status===429||response.status>=500;throw error;
    }
    const result=await response.json();
    const providerId=result?.messages?.[0]?.id;
    if(typeof providerId!=="string") throw new Error("WhatsApp response did not contain a message ID");
    return {providerId}; // provider acknowledgement, not delivered/read
  }
  return {
    sendText({to,text,customerWindowOpen}) {
      if(customerWindowOpen!==true) throw new Error("Verified customer service window required for free-form text");
      if(typeof text!=="string"||!text.trim()||text.length>4096) throw new Error("Invalid text message");
      return send(to,{type:"text",text:{body:text,preview_url:false}});
    },
    sendTemplate({to,name,language,parameters=[],optInVerified}) {
      if(optInVerified!==true) throw new Error("Verified consent required");
      if(typeof name!=="string"||! name.trim()||typeof language!=="string"||!language.trim()||!Array.isArray(parameters)||parameters.some(p=>typeof p!=="string")) throw new Error("Invalid template");
      return send(to,{type:"template",template:{name,language:{code:language},...(parameters.length?{components:[{type:"body",parameters:parameters.map(text=>({type:"text",text}))}]}:{})}});
    }
  };
}
