import{c as a,r as u,j as e}from"./index-BPlCXC6l.js";/**
 * @license lucide-react v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=a("TrendingDown",[["polyline",{points:"22 17 13.5 8.5 8.5 13.5 2 7",key:"1r2t7k"}],["polyline",{points:"16 17 22 17 22 11",key:"11uiuu"}]]);/**
 * @license lucide-react v0.344.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=a("TrendingUp",[["polyline",{points:"22 7 13.5 15.5 8.5 10.5 2 17",key:"126l90"}],["polyline",{points:"16 7 22 7 22 13",key:"kwv8wd"}]]);function x({src:o,initials:l,color:d,name:t,size:n=32,className:i=""}){const[c,g]=u.useState(!1),r={width:n,height:n},s=n>=48?"rounded-xl":"rounded-lg";return o&&!c?e.jsx("img",{src:o,alt:t?`${t} logo`:"logo",loading:"lazy",onError:()=>g(!0),style:r,className:`shrink-0 ${s} bg-white object-contain shadow-card ring-1 ring-bg-border/60 ${i}`}):e.jsx("div",{style:{background:d,...r},className:`flex shrink-0 items-center justify-center ${s} font-bold text-white shadow-card ${i}`,children:e.jsx("span",{style:{fontSize:Math.max(9,n*.32)},children:l})})}export{x as I,h as T,y as a};
