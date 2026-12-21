import {ImageResponse} from "next/og";

export const runtime = "edge";
export const alt = "Precedent — a problem-first legal-building community";
export const size = {width:1200,height:630};
export const contentType = "image/png";

export default function OpenGraphImage(){
 return new ImageResponse(
  <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"space-between",background:"#f4f2ec",color:"#18231f",padding:"76px 84px",fontFamily:"Arial, sans-serif"}}>
   <div style={{display:"flex",alignItems:"center",gap:18}}>
    <div style={{width:48,height:48,borderRadius:14,background:"#183b31",display:"flex",alignItems:"center",justifyContent:"center",color:"#f4f2ec",fontSize:30,fontWeight:700}}>P</div>
    <div style={{fontSize:27,fontWeight:700,letterSpacing:5}}>PRECEDENT</div>
   </div>
   <div style={{display:"flex",flexDirection:"column",maxWidth:940}}>
    <div style={{fontSize:22,fontWeight:700,letterSpacing:4,color:"#39745d",marginBottom:24}}>LAW HAS ENOUGH OPINIONS.</div>
    <div style={{fontSize:76,lineHeight:1.06,fontWeight:700,letterSpacing:-3}}>It needs builders.</div>
    <div style={{fontSize:29,lineHeight:1.4,color:"#58625d",marginTop:26}}>A problem-first community for people building what law needs next.</div>
   </div>
   <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:"1px solid #c9cdc5",paddingTop:24,fontSize:19,color:"#58625d"}}>
    <span>Start with a real problem. Build with care.</span>
    <span style={{color:"#183b31",fontWeight:700}}>PRECEDENT / PROBLEM → PEOPLE → PROGRESS</span>
   </div>
  </div>,
  {...size}
 );
}
