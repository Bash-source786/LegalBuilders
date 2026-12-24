import type {Metadata} from "next";
export const metadata:Metadata={
 title:"Post a problem | Precedent",
 description:"Share a recurring legal-work problem using synthetic examples. Published submissions are public and require a free account.",
 alternates:{canonical:"/problems/new"},
 robots:{index:false,follow:true},
 openGraph:{title:"Post a problem | Precedent",description:"Share a recurring legal-work problem using synthetic examples. Published submissions are public.",images:[{url:"/opengraph-image"}]},
 twitter:{card:"summary_large_image",title:"Post a problem | Precedent",description:"Share a recurring legal-work problem using synthetic examples.",images:["/opengraph-image"]},
};
export default function Layout({children}:{children:React.ReactNode}){return children}
