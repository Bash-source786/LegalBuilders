import {NextResponse} from "next/server";
export const runtime="nodejs";
export async function POST(request:Request){
 try{
  const body=await request.json() as {email?:unknown;consent?:unknown;company?:unknown};
  if(typeof body.company==="string"&&body.company.trim())return NextResponse.json({ok:true,message:"If the address can be subscribed, a confirmation email will arrive shortly."},{status:202});
  if(typeof body.email!=="string"||body.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())||body.consent!==true)return NextResponse.json({ok:false,message:"Enter a valid email address and confirm the newsletter opt-in."},{status:400});
  const apiKey=process.env.BREVO_API_KEY;const listId=Number(process.env.BREVO_NEWSLETTER_LIST_ID);const templateId=Number(process.env.BREVO_DOUBLE_OPTIN_TEMPLATE_ID);
  if(!apiKey||!Number.isSafeInteger(listId)||listId<1||!Number.isSafeInteger(templateId)||templateId<1)return NextResponse.json({ok:false,message:"Newsletter sign-up is being configured. Please try again later."},{status:503});
  const siteUrl=(process.env.PRECEDENT_SITE_URL||"https://precedent.up.railway.app").replace(/\/$/,"");
  const response=await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation",{method:"POST",headers:{"api-key":apiKey,"content-type":"application/json","accept":"application/json"},body:JSON.stringify({email:body.email.trim().toLowerCase(),includeListIds:[listId],templateId,redirectionUrl:siteUrl+"/newsletter/confirmed",contactPixelTrackingConsent:false}),cache:"no-store",signal:AbortSignal.timeout(10000)});
  if(!response.ok){const detail=await response.text().catch(()=>"");console.error("Brevo double opt-in request failed",response.status,detail.slice(0,240));return NextResponse.json({ok:false,message:"We could not start the confirmation process. Please try again later."},{status:502})}
  return NextResponse.json({ok:true,message:"Check your inbox for the confirmation link. You will only be subscribed after confirming."},{status:202});
 }catch(error){console.error("Newsletter sign-up failed",error instanceof Error?error.name:"unknown");return NextResponse.json({ok:false,message:"Newsletter sign-up is temporarily unavailable. Please try again later."},{status:503})}
}
