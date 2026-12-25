import type {Metadata} from "next";
export const metadata:Metadata={
  title:"CaseChronicle — Synthetic demo | Precedent",
  description:"A read-only synthetic case chronology demo with source references, disputed dates and a missing source. Not legal advice.",
  alternates:{canonical:"/casechronicle"},
  openGraph:{type:"website",title:"CaseChronicle — Synthetic demo | Precedent",description:"A read-only synthetic case chronology demo with source references, disputed dates and a missing source. Not legal advice.",images:[{url:"/opengraph-image"}]},
  twitter:{card:"summary_large_image",title:"CaseChronicle — Synthetic demo | Precedent",description:"A read-only synthetic case chronology demo with source references, disputed dates and a missing source. Not legal advice.",images:["/opengraph-image"]}
};
export default function Layout({children}:{children:React.ReactNode}){return children;}
