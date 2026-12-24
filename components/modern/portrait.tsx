import { useId } from "react"
import { Leopard } from "./leopard"
import { Scenery } from "./scenery"
import type { AnimalProfile, GeckoColors, HabitatName } from "../gecko-dex/types"

export const original: GeckoColors = {body:"#fa8e34",belly:"#faf7f5",eyes:"#716f6b",spots:"#110e0c"}
export function palette(values?: Partial<GeckoColors>): GeckoColors {
  const result={...original}
  for(const key of Object.keys(result) as (keyof GeckoColors)[]) {
    const color=values?.[key]
    if(color && /^#[0-9a-f]{6}$/i.test(color)) result[key]=color
  }
  return result
}

// Resolve both palette formats at render time so importing a v1 backup is lossless.
export function animalPalette(animal:AnimalProfile):GeckoColors {
  const prior=animal.colors
  return palette({
    body:prior?.skin, eyes:prior?.eyes, belly:prior?.belly, spots:prior?.dots,
    ...animal.geckoColors
  })
}

export function Gecko({colors}:{colors?:GeckoColors}){
  return <Leopard c={palette(colors)}/>
}

function Yucca({x,y,scale,fill}:{x:number,y:number,scale:number,fill:string}){
  return <g transform={"translate("+x+" "+y+") scale("+scale+")"} fill={fill}>
    {[-68,-46,-26,-8,18,41,63].map((r,i)=><g key={r} transform={"rotate("+r+") scale(1 "+[.6,.89,.76,1.12,.93,.8,.58][i]+")"}>
      <path d="M0 0Q-25-38 0-122Q19-38 0 0"/>
      <path d="M0 0V-116Q19-38 0 0" fill="#122d28" opacity=".18"/>
    </g>)}
  </g>
}

export function Landscape({name="desert"}:{name?:HabitatName}){
  const id=useId()
  return (
    <svg aria-hidden="true" className="land" viewBox="0 0 720 300" preserveAspectRatio="xMidYMax slice">
      {name!=="desert"?<Scenery name={name} id={id}/>:<>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#cde7dc"/><stop offset=".65" stopColor="#fff0cb"/></linearGradient>
      </defs>
      <path fill={"url(#"+id+")"} d="M0 0h720v300H0Z"/>
      <circle cx="532" cy="98" r="81" fill="#fff3c9" opacity=".52"/>
      <circle cx="532" cy="98" r="64" fill="#ffce78"/>
      <path d="M157 79h112q-5-9-24-9q-21-26-41-3q-20-5-25 7zM522 93h146q-9-9-31-9q-22-21-45 0q-39-5-70 9M325 42h64q-4-7-17-6q-8-12-24 0q-15 0-23 6" fill="#fffdf3" opacity=".76"/>
      <path d="M0 205L168 170Q215 146 269 139L320 109L356 116L419 156L484 117L519 126L627 78L645 80L720 41V280H0Z" fill="#b4cbb1"/>
      <path d="M0 186L132 169L178 123L218 109L272 135L359 161L440 169L503 157L614 126L679 99L720 109V260H0Z" fill="#8db6a0"/>
      <path d="M0 207L147 173L202 181L238 163Q355 181 425 199L521 178L578 182Q681 136 720 147V274H0Z" fill="#659982"/>
      <path d="M0 255Q189 205 283 217Q417 201 508 215Q674 173 720 196V300H0Z" fill="#447964"/>
      <g fill="none" stroke="#497363" strokeLinecap="round" strokeWidth="2">
        <path d="M260 63q6 0 10 5q2-6 10-7M282 47q6 0 8 4q2-5 8-5M596 46q7 0 10 6q3-6 9-6"/>
      </g>
      <Yucca x={205} y={251} scale={.65} fill="#477963"/>
      <Yucca x={655} y={249} scale={.77} fill="#285a48"/>
      <path d="M0 278Q98 205 316 230L680 214L720 252V300H0Z" fill="#c6a575"/>
      <path d="M147 300L197 256L255 225L360 207L536 213L605 227L672 267L692 300Z" fill="#cf9160"/>
      <path d="M171 279L255 225L360 207L536 213L605 227L642 251L579 255L537 268L354 254L286 275Z" fill="#f3c987"/>
      <path d="M253 230L349 212L551 219L599 235L524 246L325 244Z" fill="#ffdc9c"/>
      <path d="M288 275L343 262L364 265L301 277L266 300H235ZM488 284L548 273L587 270L523 288L511 300H472Z" fill="#ad6b45" opacity=".54"/>
      <ellipse cx="400" cy="233" rx="166" ry="14" fill="#784524" opacity=".23"/>
      <path d="M0 300V260L107 240L163 254L175 265L248 295L251 300ZM551 300L611 265L661 241L720 228V300Z" fill="#346852"/>
      <Yucca x={155} y={310} scale={1.04} fill="#29594b"/>
      <Yucca x={208} y={314} scale={.61} fill="#719851"/>
      <Yucca x={694} y={303} scale={1.32} fill="#184937"/>
      <Yucca x={612} y={316} scale={.58} fill="#699656"/>
      <g fill="#e99c54">{[177,184,190,598,606,614].map((x,i)=><circle key={x} cx={x} cy={260-8*(i%3)} r="4"/>)}</g>
      </>}
    </svg>
  )
}

export function Habitat({animal}:{animal:AnimalProfile}){
  const photo=animal.customPhoto && animal.usePhoto!==false
  if(animal.hidePicture)return null
  return <div className={"habitat"+(animal.habitatBackground==="plain"?" plain":"")} data-background={animal.habitatBackground??"desert"}>
    {animal.habitatBackground!=="plain"&&<Landscape name={animal.habitatBackground}/>}
    <div className="resident">{photo?<img className="photo" alt={animal.name} src={animal.customPhoto}/>: animal.species==="RHINO BEETLE"?<img src="/images/beetle-sprite.png" alt="Rhino beetle"/>:<Gecko colors={animalPalette(animal)}/>}</div>
  </div>
}



