import type {MetadataRoute} from "next";
const base=process.env.NEXT_PUBLIC_SITE_URL||"https://precedent.up.railway.app";
export default function robots():MetadataRoute.Robots{return {rules:[{userAgent:"*",allow:["/","/about","/problems","/projects","/sprint","/templates","/glossary","/build-log","/societies","/mentors","/clinics","/responsible-building","/code-of-conduct","/contact","/terms","/privacy","/casechronicle"],disallow:["/login","/search","/studio","/moderation","/build","/account","/api","/?view=case"]}],sitemap:base+"/sitemap.xml"}}
