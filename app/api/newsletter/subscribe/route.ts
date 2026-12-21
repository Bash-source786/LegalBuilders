import {NextResponse} from "next/server";
export const runtime="nodejs";

const genericSuccess={ok:true,message:"If the address can be subscribed, a confirmation email will arrive shortly."};
const validEmail=(value:string)=>value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function isAllowedOrigin(request:Request){
 const origin=request.headers.get("origin");
 if(!origin)return false;
 try{
  const supplied=new URL(origin).origin;
  const requestOrigin=new URL(request.url).origin;
  const configured=process.env.PRECEDENT_SITE_URL||process.env.NEXT_PUBLIC_SITE_URL;
  const allowed=new Set([requestOrigin]);
  if(configured)allowed.add(new URL(configured).origin);
  return allowed.has(supplied);
 }catch{return false}
}

export async function POST(request:Request){
 if(!isAllowedOrigin(request))return NextResponse.json({ok:false,message:"This request could not be verified."},{status:403});
 const contentType=request.headers.get("content-type")||"";
 if(!contentType.toLowerCase().includes("application/json"))return NextResponse.json({ok:false,message:"Invalid request."},{status:415});
 const contentLength=Number(request.headers.get("content-length")||0);
 if(contentLength>4096)return NextResponse.json({ok:false,message:"Invalid request."},{status:413});
 try{
  const raw=await request.text();
  if(raw.length>4096)return NextResponse.json({ok:false,message:"Invalid request."},{status:413});
  const body=JSON.parse(raw) as {email?:unknown;consent?:unknown;company?:unknown};
  if(typeof body.company==="string"&&body.company.trim())return NextResponse.json(genericSuccess,{status:202});
  if(process.env.NEXT_PUBLIC_NEWSLETTER_ENABLED!=="true")return NextResponse.json({ok:false,message:"Newsletter sign-up is not open yet. Please try again later."},{status:503});
  if(typeof body.email!=="string"||!validEmail(body.email.trim())||body.consent!==true)return NextResponse.json({ok:false,message:"Enter a valid email address and confirm the newsletter opt-in."},{status:400});
  const apiKey=process.env.BREVO_API_KEY;
  const listId=Number(process.env.BREVO_NEWSLETTER_LIST_ID);
  const templateId=Number(process.env.BREVO_DOUBLE_OPTIN_TEMPLATE_ID);
  if(!apiKey||!Number.isSafeInteger(listId)||listId<1||!Number.isSafeInteger(templateId)||templateId<1){
   console.error("Newsletter integration is enabled without complete Brevo configuration.");
   return NextResponse.json({ok:false,message:"Newsletter sign-up is temporarily unavailable. Please try again later."},{status:503});
  }
  const configuredSite=process.env.PRECEDENT_SITE_URL||new URL(request.url).origin;
  const siteUrl=new URL(configuredSite).origin;
  const response=await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation",{
   method:"POST",
   headers:{"api-key":apiKey,"content-type":"application/json","accept":"application/json"},
   body:JSON.stringify({
    email:body.email.trim().toLowerCase(),
    includeListIds:[listId],
    templateId,
    redirectionUrl:siteUrl+"/newsletter/confirmed",
    contactPixelTrackingConsent:false
   }),
   cache:"no-store",
   signal:AbortSignal.timeout(10000)
  });
  if(!response.ok){
   console.error("Brevo double opt-in request failed with status",response.status);
   return NextResponse.json({ok:false,message:"We could not start the confirmation process. Please try again later."},{status:502});
  }
  return NextResponse.json({ok:true,message:"Check your inbox for the confirmation link. You will only be subscribed after confirming."},{status:202});
 }catch(error){
  console.error("Newsletter sign-up failed",error instanceof Error?error.name:"unknown");
  return NextResponse.json({ok:false,message:"Newsletter sign-up is temporarily unavailable. Please try again later."},{status:503});
 }
}
