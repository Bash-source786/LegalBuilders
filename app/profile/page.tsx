"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import SiteNav from "@/components/site-nav";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import "../public.css";

type Profile={username:string;display_name:string;is_public:boolean};

export default function ProfileSettings(){
 const [profile,setProfile]=useState<Profile|null>(null);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");
 useEffect(()=>{
  let alive=true;
  const db=createSupabaseBrowserClient();
  if(!db){setNotice("Profile settings are temporarily unavailable.");setLoading(false);return}
  void (async()=>{
   const {data:{user},error:authError}=await db.auth.getUser();
   if(authError||!user){if(alive){setNotice("Sign in to manage your public profile.");setLoading(false)}return}
   const {data,error}=await db.from("profiles").select("username,display_name,is_public").eq("id",user.id).maybeSingle();
   if(!alive)return;
   if(error||!data){setNotice("Your profile could not be loaded. Please try again.");setLoading(false);return}
   setProfile(data as Profile);setLoading(false);
  })();
  return()=>{alive=false};
 },[]);
 async function toggle(){
  const db=createSupabaseBrowserClient();if(!db||!profile||busy)return;
  setBusy(true);setNotice("");
  try{
   const {data:{user},error:authError}=await db.auth.getUser();
   if(authError||!user)throw new Error("Your session has expired. Sign in again.");
   const next=!profile.is_public;
   const {error}=await db.from("profiles").update({is_public:next}).eq("id",user.id);
   if(error)throw error;
   setProfile({...profile,is_public:next});
   setNotice(next?"Your profile is now public.":"Your profile is now private and hidden from public profile pages.");
  }catch{setNotice("We could not update this setting. Please refresh and try again.")}finally{setBusy(false)}
 }
 return <main className="public-page">
  <SiteNav/>
  <p className="public-kicker">ACCOUNT / PROFILE VISIBILITY</p>
  <h1>Your public profile.</h1>
  <p className="public-lede">Choose whether your Precedent profile and its portfolio page can be viewed by anyone.</p>
  {loading?<p>Loading your profile…</p>:profile?<section className="public-panel">
   <p><b>{profile.display_name||profile.username}</b> · @{profile.username}</p>
   <div className="public-detail"><b>Visibility</b><span>{profile.is_public?"Public":"Private"}</span></div>
   <p>{profile.is_public?"Anyone can view your public profile and the public work attached to it.":"Your profile is hidden from public profile pages. Your account and private work remain available to you."}</p>
   <button className="public-button" type="button" onClick={toggle} disabled={busy}>{busy?"Saving…":profile.is_public?"Make profile private":"Make profile public"}</button>
   {profile.is_public&&<p><Link className="public-link" href={"/members/"+profile.username}>View your public profile →</Link></p>}
  </section>:<section className="public-warning">{notice}{notice.startsWith("Sign in")&&<p><Link className="public-link" href="/login?next=/profile">Sign in →</Link></p>}</section>}
  {notice&&profile&&<p className="public-status" role="status">{notice}</p>}
  <p className="public-meta">New profiles are public by default. You can change this setting at any time. Hiding your profile does not delete public problems or projects you have already published.</p>
 </main>;
}
