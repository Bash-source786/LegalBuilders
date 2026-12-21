type BrevoEmail={to:string;subject:string;htmlContent:string};
export async function sendBrevoTransactionalEmail({to,subject,htmlContent}:BrevoEmail):Promise<boolean>{
 const apiKey=process.env.BREVO_API_KEY;const senderEmail=process.env.BREVO_SENDER_EMAIL;
 if(!apiKey||!senderEmail)return false;
 try{const response=await fetch("https://api.brevo.com/v3/smtp/email",{method:"POST",headers:{"api-key":apiKey,"content-type":"application/json","accept":"application/json"},body:JSON.stringify({sender:{name:process.env.BREVO_SENDER_NAME||"Precedent",email:senderEmail},to:[{email:to}],subject,htmlContent}),cache:"no-store",signal:AbortSignal.timeout(10000)});if(!response.ok)console.error("Brevo transactional email failed",response.status);return response.ok}catch(error){console.error("Brevo transactional email request failed",error instanceof Error?error.name:"unknown");return false}
}
