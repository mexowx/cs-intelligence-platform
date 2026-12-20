'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main style={{padding:'4rem'}}><h1>We couldn’t load this view</h1><p>Reload the synthetic demonstration or try again.</p><button onClick={reset}>Try again</button></main>;}
