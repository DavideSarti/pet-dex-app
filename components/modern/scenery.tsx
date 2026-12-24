import type { HabitatName } from "../gecko-dex/types"

export const backdrops:readonly {key:HabitatName;label:string}[]=[
  {key:"desert",label:"Desert"},
  {key:"forest",label:"Rainforest"},
  {key:"coast",label:"Coast"},
  {key:"alpine",label:"Alpine"},
  {key:"night",label:"Moonrise"},
  {key:"plain",label:"None"}
]

function Pine({x,y,h,color}:{x:number,y:number,h:number,color:string}){
  return <path fill={color} transform={"translate("+x+" "+y+") scale("+h/100+")"}
    d="M-3 0V-16L-30-10L-15-34L-24-31L-10-57L-17-55L0-100L17-55L11-57L24-31L15-34L30-10L3-16V0Z"/>
}
function Pines({x,y,size,color}:{x:number,y:number,size:number,color:string}){
  return <>{[.7,.45,.82,.59,1,.48,.74,.5,.92,.6,.75].map((scale,i)=>
    <Pine key={i} x={x+(i-5)*size*.26} y={y-3*(i%3)} color={color} h={size*scale}/>)}</>
}
function Frond({x,y,k,color}:{x:number,y:number,k:number,color:string}){
  return <g transform={"translate("+x+" "+y+") scale("+k+" "+Math.abs(k)+")"}>
    {[-65,-38,-15,12,39,68].map((a,i)=><g key={i} transform={"rotate("+a+") scale("+[.65,.88,1,.84,.72,.57][i]+")"}>
      <path d="M0 0Q-48-76 9-132Q40-54 0 0" fill={color}/>
      <path d="M0 0L9-132Q40-54 0 0" fill="#062f32" opacity=".23"/>
      <path d="M0 0L6-102" stroke="#f9ffa8" opacity=".3" strokeWidth="2"/>
    </g>)}
  </g>
}
function Palm({x,y,k}:{x:number,y:number,k:number}){
  return <g transform={"translate("+x+" "+y+") scale("+k+" "+Math.abs(k)+")"}>
    <path d="M0 0Q-1-82 56-153L62-151Q15-74 17 0Z" fill="#744931"/>
    <path d="M14-45L24-42M25-77L35-73M41-108L48-105" stroke="#a97850" strokeWidth="4"/>
    {[-139,-96,-52,-12,32,79].map((a,i)=><path key={a} fill={i%2?"#227568":"#195f59"}
      transform={"translate(58 -147) rotate("+a+") scale("+[.72,.87,.8,1,.95,.8][i]+")"}
      d="M0 0Q22-59 110-12Q93-15 76-13L69-22L71-13L54-11L46-22L48-10L26-8L21-14L22-7Z"/>)}
  </g>
}
function Sky({id,top,horizon}:{id:string,top:string,horizon:string}){
  return <>
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2=".75">
      <stop stopColor={top}/><stop offset="1" stopColor={horizon}/>
    </linearGradient></defs>
    <path fill={"url(#"+id+")"} d="M0 0H720V300H0Z"/>
  </>
}
function Alpine({id}:{id:string}){
  return <>
    <Sky id={id} top="#89c8ef" horizon="#fdf2d9"/>
    <path fill="#fffdf5" opacity=".85" d="M82 84Q103 72 119 74Q143 38 187 68Q209 68 221 82ZM405 60Q425 51 441 52Q456 28 475 47Q510 38 529 60Z"/>
    <path fill="#acc6d8" d="M0 124L68 93L124 137L229 58L268 106L327 97L373 148L520 57L550 92L617 68L720 112V210H0Z"/>
    <path fill="#738db1" d="M0 187L141 107L179 123L280 29L310 76L333 68L412 143L480 119L540 19L609 93L630 86L720 158V210H0Z"/>
    <path fill="#4a7191" d="M280 29L222 179L325 132L300 111L310 76ZM540 19L502 119L474 166L613 180L574 92Z"/>
    <path fill="#f3f8fa" d="M201 103L280 29L310 76L333 68L383 116L337 91L321 100L285 62L266 94L252 85L240 100L233 91ZM483 115L540 19L610 94L566 71L566 83L544 54L529 95L517 82Z"/>
    <path fill="#387a7e" d="M0 122L74 136L171 171L309 189L395 185L495 156L574 163L720 112V220H0Z"/>
    <Pines x={155} y={192} size={77} color="#2a6967"/><Pines x={600} y={192} size={71} color="#2a6967"/>
    <path fill="#64c8c0" d="M0 185H720V300H0Z"/>
    <path d="M35 192H300M90 204H208M479 194H674M562 206H651M194 198H270" stroke="#d6ffff" strokeWidth="4" strokeLinecap="round"/>
    <Pine x={117} y={253} h={193} color="#18494d"/><Pine x={626} y={255} h={150} color="#17484c"/>
    <path fill="#648a69" d="M0 216L118 223L276 214L370 232L613 209L720 223V300H0Z"/>
    <path fill="#657477" d="M95 300L208 235L302 221L470 220L550 241L678 300Z"/>
    <path fill="#c1c6b0" d="M130 300L201 233L309 207L489 210L587 243L541 273L467 261L384 280L232 267Z"/>
    <path fill="#ebdfc3" d="M194 243L307 210L464 211L569 238L472 230L275 243Z"/>
    <path fill="#3b7063" d="M0 261L114 245L274 300H0ZM470 300L601 252L720 238V300Z"/>
  </>
}
function Coast({id}:{id:string}){
  return <>
    <Sky id={id} top="#58c5dd" horizon="#fff7d1"/>
    <circle cx="213" cy="85" r="52" fill="#fff4be"/>
    <path fill="#fffdf3" d="M89 102Q114 84 135 88Q165 57 202 86Q247 79 269 102ZM353 65Q370 60 382 62Q406 29 437 55Q476 45 499 65Z"/>
    <path fill="#549d92" d="M360 157L448 131L474 96L507 90L554 129L600 102L663 153V189H360Z"/>
    <path fill="#297d73" d="M459 158L501 119L542 132L568 125L633 157Z"/>
    <path fill="#169eb6" d="M0 152H720V300H0Z"/>
    <path fill="#5ed5ca" d="M0 166Q154 176 272 173T720 165V288H0Z"/>
    <path fill="#fff5db" d="M0 197Q173 217 356 197T720 201V300H0Z"/>
    <path fill="#efb87c" d="M0 207Q176 234 353 208T720 216V300H0Z"/>
    <path fill="#ffe2a5" d="M64 263Q228 213 376 222Q564 235 720 217V300H55Z"/>
    <path d="M107 159H220M237 171H292M496 179H577M602 166H658M131 186H173M181 186H193" stroke="white" opacity=".86" strokeWidth="4" strokeLinecap="round"/>
    <Palm x={95} y={240} k={1.12}/><Palm x={654} y={247} k={-.87}/>
    <Frond x={115} y={300} k={.81} color="#307e60"/><Frond x={610} y={303} k={-.61} color="#408f69"/>
    <path d="M283 69q10-2 17 7q6-11 20-11M324 49q6-1 13 6q6-8 15-7" fill="none" stroke="#296369" strokeLinecap="round" strokeWidth="3"/>
  </>
}
function Forest({id}:{id:string}){
  return <>
    <Sky id={id} top="#47957f" horizon="#eff5b0"/>
    <path fill="#266b61" opacity=".45" d="M93 0H150L195 252H133ZM215 0H241L278 240H263ZM524 0H568L547 240H516ZM632 0H692L632 251H582Z"/>
    <path fill="#feffc1" opacity=".28" d="M389 0H446L241 230H141ZM475 0H495L377 230H310Z"/>
    <path fill="#559f78" d="M0 201Q36 145 164 160Q201 114 255 157Q338 120 391 190Q466 129 524 158Q621 113 720 152V300H0Z"/>
    <path fill="#1e5c4d" d="M0 0H130Q145 87 121 195L198 247L0 272ZM720 0H628Q666 127 576 222L720 246Z"/>
    <path d="M178 0Q132 76 213 118Q251 128 240 74M603 0Q562 112 625 152M569 0Q564 87 525 85Q502 74 524 64" fill="none" stroke="#326e4d" strokeWidth="6"/>
    <Frond x={119} y={232} k={1.03} color="#328864"/><Frond x={589} y={257} k={-1.1} color="#286c55"/>
    <Frond x={218} y={233} k={.47} color="#85b556"/><Frond x={555} y={236} k={-.55} color="#88b75b"/>
    <path fill="#0d4c40" d="M0 0H345Q302 43 248 30Q232 60 179 40Q116 101 0 78ZM720 0H421Q453 40 530 29Q544 75 633 51Q691 83 720 80Z"/>
    <path fill="#784c37" d="M0 268Q361 165 720 249V300H0Z"/>
    <path fill="#ab774d" d="M59 292Q333 193 693 243L519 256L419 276L252 254Z"/>
    <path fill="#97be54" d="M0 251Q232 207 399 210Q565 205 720 245L681 264L575 245L534 260L489 241L345 245L288 234L198 258L100 247L0 279Z"/>
    <path fill="#b9d474" d="M168 231Q297 192 568 224L451 233L307 225Z"/>
    <Frond x={113} y={319} k={.74} color="#164d40"/><Frond x={636} y={325} k={-.95} color="#113e39"/>
    <g fill="#f4ffab">{[[173,102],[240,164],[401,69],[520,144],[375,32],[541,177],[278,122],[309,79]].map(([x,y])=><circle key={x} cx={x} cy={y} r={3}/>)}</g>
  </>
}
function Night({id}:{id:string}){
  return <>
    <Sky id={id} top="#262861" horizon="#da8eab"/>
    <circle cx="228" cy="78" r="62" fill="#e1cfef" opacity=".13"/>
    <path fill="#fff1ce" d="M248 39A43 43 0 1 0 269 94A35 35 0 0 1 248 39"/>
    <g fill="#fff7d7">{Array.from({length:42},(_,i)=>
      <circle key={i} cx={(i*173+121)%700} cy={(i*i*23+14)%145} r={i%3===0?2:1}/>)}
      {[[176,58],[352,42],[462,77],[563,38],[261,140]].map(([x,y])=>
        <path key={x} transform={"translate("+x+" "+y+")"} d="M0-9L2-2L7 0L2 2L0 9L-2 2L-7 0L-2-2Z"/>)}</g>
    <path fill="#765e99" d="M0 174L135 96L261 159L340 134L423 170L542 98L591 128L650 77L720 142V240H0Z"/>
    <path fill="#464879" d="M0 113L244 196L356 169L474 188L624 125L720 146V300H0Z"/>
    <Pines x={142} y={235} size={106} color="#343663"/><Pines x={638} y={224} size={135} color="#292d54"/>
    <path fill="#242a4a" d="M0 173Q377 278 720 151V300H0Z"/>
    <path fill="#5b5080" d="M123 300L231 218L442 214L564 222L628 300Z"/>
    <path fill="#a892b7" d="M183 258L239 216L353 204L510 212L576 235L485 264L341 253L261 267Z"/>
    <path fill="#dbb7c5" d="M224 230L264 214L359 204L507 213L545 226L384 221Z"/>
    <Frond x={130} y={311} k={.82} color="#20233d"/><Frond x={590} y={318} k={-.73} color="#181e38"/>
  </>
}
export function Scenery({name,id}:{name:Exclude<HabitatName,"desert">,id:string}){
  return <>
    {name==="forest"?<Forest id={id}/>:name==="coast"?<Coast id={id}/>:name==="night"?<Night id={id}/>:name==="alpine"?<Alpine id={id}/>:null}
    {name!=="plain"&&<ellipse cx="381" cy="239" rx="157" ry="13" fill="#10232a" opacity=".19"/>}
  </>
}
