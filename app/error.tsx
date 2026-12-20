"use client";
import {useEffect} from "react";
export default function Error({error,reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>{console.error("Precedent page error", {digest:error.digest});},[error.digest]);return <main className="public-page" role="alert"><p className="public-kicker">PRECEDENT</p><h1>Something went wrong.</h1><p className="public-lede">This page could not be loaded. Please refresh and try again. If the problem continues, contact the Precedent team.</p><button className="public-button" onClick={()=>reset()}>Try again</button></main>}
