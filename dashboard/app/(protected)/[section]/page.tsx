import SectionView from './section-view';

// Every section is prebuilt, so the menu can prefetch it and a click opens the page at once
// instead of waiting for the server.
const SECTIONS=['team','seo','audit','blog','sales','cold-email','instagram','linkedin','leads','reports','settings'];
export const dynamicParams=false;
export function generateStaticParams(){return SECTIONS.map(section=>({section}));}

export default function Page({params}:{params:{section:string}}){return <SectionView key={params.section} section={params.section}/>;}
