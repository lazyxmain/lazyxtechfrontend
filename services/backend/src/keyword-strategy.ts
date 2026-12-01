const LOCATIONS=['Bhopal','Indore','Delhi','Mumbai','Bangalore','Pune','Hyderabad','Ahmedabad','Jaipur','Gurgaon','Noida','Chennai','India'];
const SERVICES=[
 'software development','software development company','custom software development','software development services',
 'web development','web development company','web development services','website development company',
 'web design','web design company','website design company','website development services',
 'Next.js development','Next.js development company','React development','React development company',
 'Node.js development','Node.js development company','full stack development','full stack development company',
 'custom web application development','web application development','SaaS development','SaaS development company',
 'ecommerce development','ecommerce development company','Shopify development','Shopify development company',
 'WordPress development','WordPress development company','WordPress website development','ecommerce website development',
 'API development','REST API development','backend development','frontend development',
 'UI UX development','business website development','startup web development','enterprise software development',
 'SEO services','technical SEO services','SEO company','SEO agency','local SEO services'
];
const MODIFIERS=['best','top','professional','affordable','reliable','experienced','trusted','leading','expert','custom','modern','premium','for startups','for small business','for businesses','for ecommerce','for enterprises','near me'];
const INTENTS=['company','agency','services','developers','development company','development agency'];

function clean(value:string){return value.replace(/\\s+/g,' ').trim();}
function unique(values:string[]){return [...new Set(values.map(clean).filter(Boolean))];}

export function buildKeywordStrategy(){
 const keywords:string[]=[];
 for(const location of LOCATIONS){
  for(const service of SERVICES){
   keywords.push(service+' in '+location);
   for(const modifier of MODIFIERS.slice(0,14)) keywords.push(modifier+' '+service+' in '+location);
   for(const intent of INTENTS) keywords.push(service+' '+intent+' in '+location);
  }
 }
 for(const service of SERVICES) for(const modifier of MODIFIERS) keywords.push(modifier+' '+service+' India');
 return unique(keywords).slice(0,5000);
}

export function keywordStrategy(){
 const keywords=buildKeywordStrategy();
 return {
  total:keywords.length,
  generatedAt:new Date().toISOString(),
  market:'India',
  primaryLocation:'Bhopal',
  focus:'LazyXTech software and web development agency',
  keywords
 };
}
