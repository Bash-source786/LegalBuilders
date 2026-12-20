import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots{return {rules:[{userAgent:"*",allow:["/","/about","/problems","/projects","/sprint","/templates","/responsible-building","/code-of-conduct","/contact","/terms","/privacy"],disallow:["/login","/studio","/build","/casechronicle","/account","/api"]}],sitemap:"https://precedent.up.railway.app/sitemap.xml"}}
