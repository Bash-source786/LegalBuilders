import type {Metadata} from "next";
import {createSupabaseServerClient} from "@/lib/supabase-server";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const {id}=await params;try{const db=await createSupabaseServerClient();const {data,error}=await db.from("repositories").select("name,slug,description").eq("id",id).eq("visibility","public").maybeSingle();if(!error&&data){const title=(data.name||data.slug)+" | Precedent";return {title,description:data.description,openGraph:{title,description:data.description,images:[{url:"/precedent-lockup.webp"}]},twitter:{card:"summary_large_image",title,description:data.description,images:["/precedent-lockup.webp"]}}}}catch{console.error("Project metadata unavailable")}return {title:"Public project | Precedent",description:"A public project page on Precedent."}}
export default function Layout({children}:{children:React.ReactNode}){return children}
