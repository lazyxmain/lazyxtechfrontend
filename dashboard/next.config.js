/** @type {import('next').NextConfig} */
const api=(process.env.NEXT_PUBLIC_API_URL||(process.env.NODE_ENV==='production'?'https://lazyxtech-backend.onrender.com':'http://localhost:4000')).replace(/\/$/,'');
module.exports={
 reactStrictMode:true,poweredByHeader:false,compress:true,
 experimental:{optimizePackageImports:['lucide-react']},
 // Pages from the old, bigger dashboard.
 async redirects(){return ['speed','keywords','competitors','content','notifications','agents','automation'].map(p=>({source:'/'+p,destination:'/',permanent:false}))},
 // All /api calls go straight to the backend from here (rewrites run before any catch-all route).
 async rewrites(){return [
  {source:'/api/:path*',destination:api+'/api/:path*'},
  {source:'/auth/:path*',destination:api+'/api/auth/:path*'}
 ]}
};
