import type {Metadata} from "next";
export const metadata:Metadata={
 title:"Legal Project Builder | Precedent",
 description:"Build a legal technology prototype using your own AI provider key. Use synthetic information and review every generated result.",
 alternates:{canonical:"/build"},
 openGraph:{title:"Legal Project Builder | Precedent",description:"Build a legal technology prototype with human review.",images:[{url:"/opengraph-image"}]},
 twitter:{card:"summary_large_image",title:"Legal Project Builder | Precedent",description:"Build a legal technology prototype with human review.",images:["/opengraph-image"]},
};
export default function Layout({children}:{children:React.ReactNode}){return children}
