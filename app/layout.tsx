import type {Metadata} from 'next';
import '../src/styles.css';
export const metadata:Metadata={title:'CS Intelligence | Service Innovation',description:'Independent AI-powered Customer Satisfaction Strategy & Process Innovation Platform. Designed and developed by Sua. All demonstration records are synthetic.',applicationName:'CS Intelligence',robots:{index:false,follow:false},icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
