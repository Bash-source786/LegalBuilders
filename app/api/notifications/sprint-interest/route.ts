import {NextResponse} from "next/server";
import {createSupabaseServerClient} from "@/lib/supabase-server";
import {sendBrevoTransactionalEmail} from "@/lib/brevo";
export const runtime="nodejs";
const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]||char));
export async function POST(){
 try{
  const db=await createSupabaseServerClient();const {data:{user},error:authError}=await db.auth.getUser();
  if(authError||!user)return NextResponse.json({ok:false},{status:401});
  const {data:entry,error}=await db.from("sprint_waitlist").select("role,problem_interest,consent_to_contact").eq("user_id",user.id).maybeSingle();
  if(error||!entry||entry.consent_to_contact!==true)return NextResponse.json({ok:false},{status:404});
  const destination=process.env.PRECEDENT_NOTIFICATION_EMAIL;
  if(!destination||!process.env.BREVO_API_KEY||!process.env.BREVO_SENDER_EMAIL)return NextResponse.json({ok:false,configured:false},{status:503});
  const email=escapeHtml(user.email||"Not available");const role=escapeHtml(entry.role||"Not specified");const problem=escapeHtml(entry.problem_interest||"Not specified");
  const sent=await sendBrevoTransactionalEmail({to:destination,subject:"New Precedent Sprint expression of interest",htmlContent:`<h2>New Sprint expression of interest</h2><p><b>Email:</b> ${email}</p><p><b>Role:</b> ${role}</p><p><b>Problem:</b> ${problem}</p><p>This person consented to be contacted about the Precedent Sprint. This is an expression of interest, not an application or confirmed place.</p>`});
  return sent?NextResponse.json({ok:true}):NextResponse.json({ok:false},{status:502});
 }catch(error){console.error("Sprint notification failed",error instanceof Error?error.name:"unknown");return NextResponse.json({ok:false},{status:503})}
}
