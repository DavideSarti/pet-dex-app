import { useState } from "react"
import { Bug, Droplets, Scale, Layers, Pill, Stethoscope, Sprout, StickyNote, Plus, Minus, Trash2, Check } from "lucide-react"
import type { AnimalProfile, HealthLogEntry, Prescription } from "../gecko-dex/types"
import { Dialog, Submit } from "./editors"
import { displayDate, logDate, localDate, relative } from "./calendar"

export const controls={
  feeding:{icon:Bug,label:"Feed",title:"Feeding"},
  water:{icon:Droplets,label:"Water",title:"Water change"},
  weight:{icon:Scale,label:"Weight",title:"Weight"},
  shed:{icon:Layers,label:"Shed",title:"Shedding"},
  meds:{icon:Pill,label:"Medication",title:"Medication"},
  note:{icon:StickyNote,label:"Note",title:"Notes"},
  vet:{icon:Stethoscope,label:"Vet",title:"Vet visit"},
  substrate:{icon:Sprout,label:"Substrate",title:"Substrate"}
}
export type Action=keyof typeof controls
export const titleCase=(s:string)=>s===s.toUpperCase()?s.toLowerCase().replace(/\b[a-z]/g,m=>m.toUpperCase()):s
export function Badge({kind}:{kind:Action}){
  const Icon=controls[kind].icon
  return <span className={"badge "+kind}><Icon/></span>
}

function kindOf(e:HealthLogEntry):Action{
  return e.type==="vet"&&e.text.startsWith("WEIGHT:")?"weight":e.type
}

export function LogList({pet,full=false}:{pet:AnimalProfile,full?:boolean}){
  const [filter,set]=useState("all")
  const rows=pet.healthLog.map(e=>({e,date:logDate(e),kind:kindOf(e)})).reverse()
    .sort((a,b)=>b.date.localeCompare(a.date)).filter(r=>!full||filter==="all"||filter===r.kind)
  return <>
    {full&&<div className="filters">{["all",...Object.keys(controls).filter(k=>pet.healthLog.some(e=>kindOf(e)===k))].map(k=>
      <button key={k} aria-pressed={filter===k} onClick={()=>set(k)}>{k==="all"?"All":controls[k as Action].title}</button>)}</div>}
    {!rows.length&&<div className="blank">No activity yet</div>}
    {(full?rows:rows.slice(0,4)).map(({e,date,kind},i)=>{
      const match=e.text.match(/^(?:VET|FEED|SHED|MEDS|WATER|SUBSTRATE|NOTE): (\d{2}\/\d{2}) - /)
      const details=kind==="note"
        ? e.text.replace(/^NOTE:\s*(?:\d{2}\/\d{2} - )?/,"")
        : e.text.replace(/^(?:VET|FEED|SHED|MEDS|WATER|WEIGHT|SUBSTRATE):\s*/,"").replace(/^\d{2}\/\d{2} - /,"").replace("g LOGGED"," g")
      const label=date?(full?displayDate(date):relative(date)):match?.[1]||""
      return <div key={e.id+"-"+i} className="activity-row">
        <Badge kind={kind}/><div className="grow"><b>{controls[kind].title}</b><span>{kind!=="note"&&details===details.toUpperCase()?details.charAt(0)+details.slice(1).toLowerCase():details}</span></div>
        <time title={date||"Original record without a full date"}>{label}</time>
      </div>
    })}
  </>
}

export type LastCare={feeding:string,water:string}
type CareProps={pet:AnimalProfile,lastCare:LastCare,close:()=>void,record:(text:string,patch:Partial<AnimalProfile>)=>void}
export function Feed({close,record,lastCare}:CareProps){
  const [items,set]=useState([{name:"Crickets",custom:"",qty:3}])
  const [extra,custom]=useState("")
  const [supplements,toggle]=useState<string[]>([])
  function edit(index:number,patch:Partial<typeof items[number]>){set(items.map((r,i)=>i===index?{...r,...patch}:r))}
  return <Dialog title="Log feeding" close={close}>
    <p>Last feed &middot; <strong>{lastCare.feeding}</strong></p>
    <form onSubmit={e=>{e.preventDefault()
      const foods=items.map(i=>i.qty+" "+(i.name==="Custom"?i.custom.trim():i.name).toLowerCase())
      const extras=[...supplements,extra.trim()].filter(Boolean)
      record(foods.join(", ")+(extras.length?" · "+extras.join(", "):""),{lastFeed:localDate()})
    }}>
      <div className="fields">
        {items.map((item,i)=><div key={i}>
          <div className="food">
            <select aria-label="Feeder" value={item.name} onChange={e=>edit(i,{name:e.target.value})}>{["Crickets","Mealworms","Roaches","Custom"].map(n=><option key={n}>{n}</option>)}</select>
            <div className="stepper">
              <button type="button" aria-label="Decrease quantity" disabled={item.qty<=1} onClick={()=>edit(i,{qty:item.qty-1})}><Minus/></button><b>{item.qty}</b>
              <button type="button" aria-label="Increase quantity" disabled={item.qty>=99} onClick={()=>edit(i,{qty:item.qty+1})}><Plus/></button>
            </div>
            {items.length>1&&<button type="button" className="icon-btn" aria-label="Remove feeder" onClick={()=>set(items.filter((_,idx)=>idx!==i))}><Trash2/></button>}
          </div>
          {item.name==="Custom"&&<input type="text" required pattern=".*\S.*" placeholder="Feeder name" aria-label="Feeder name" value={item.custom} onChange={e=>edit(i,{custom:e.target.value})}/>}
        </div>)}
        {items.length<4&&<button type="button" className="link" onClick={()=>set([...items,{name:"Mealworms",qty:1,custom:""}])}><Plus/>Add feeder</button>}
        <div><b>Supplements</b><div className="filters">{["Calcium","D3","Multivitamin"].map(s=>
          <button type="button" key={s} aria-pressed={supplements.includes(s)} onClick={()=>toggle(supplements.includes(s)?supplements.filter(x=>x!==s):[...supplements,s])}>{s}</button>)}</div>
          <input type="text" placeholder="Other supplement (optional)" aria-label="Other supplement" value={extra} onChange={e=>custom(e.target.value)}/>
        </div>
      </div><Submit close={close} label="Save feeding"/>
    </form>
  </Dialog>
}

export function SimpleCare({kind,close,record,pet,lastCare}:CareProps&{kind:"water"|"shed"|"substrate"|"vet"}){
  const [value,set]=useState(kind==="shed"?"Clean":kind==="substrate"?pet.substrate||"Oak flake soil":"")
  return <Dialog title={kind==="water"?"Change water":kind==="vet"?"Add vet note":"Log "+controls[kind].label.toLowerCase()} close={close}>
    <form onSubmit={e=>{e.preventDefault()
      const now=localDate()
      if(kind==="water") record("Fresh water",{lastWaterChange:now})
      else if(kind==="shed") record(value,{lastShed:now})
      else if(kind==="substrate") record(value,{lastSubstrateChange:now,substrate:value})
      else record(value,{})
    }}>
      {kind==="water"?<>
        <p>Last water change &middot; <strong>{lastCare.water}</strong></p>
        <p>Record a fresh water change for {titleCase(pet.name)} today?</p>
      </>:
       kind==="shed"?<><b>Shed quality</b><div className="filters">{["Clean","Partial","Stuck"].map(s=><button type="button" key={s} aria-pressed={s===value} onClick={()=>set(s)}>{s}</button>)}</div></>:
       <label>{kind==="vet"?"Notes":"Substrate type"}<input type="text" required list="choices" value={value} onChange={e=>set(e.target.value)}/></label>}
      {kind==="substrate"&&<datalist id="choices">{["Oak flake soil","Coconut fiber","Fermented wood","Leaf litter mix"].map(s=><option key={s}>{s}</option>)}</datalist>}
      <Submit close={close} label={kind==="water"?"Log water change":"Save entry"}/>
    </form>
  </Dialog>
}

export function Medication({pet,close,record}:CareProps){
  const [adding,set]=useState(!pet.prescriptions.length)
  const [end,setEnd]=useState("")
  const today=localDate()
  function update(rx:Prescription,stop=false){
    const doses=stop?rx.dosesGiven:[...rx.dosesGiven,today]
    const done=stop||doses.length>=rx.totalDays*rx.dosesPerDay
    record(rx.medName+(stop?" · course ended":" · dose "+doses.length),{prescriptions:pet.prescriptions.map(p=>p.id===rx.id?{...rx,completed:done,dosesGiven:doses}:p)})
  }
  return <Dialog title="Medication" close={close}>
    {adding?<form onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      const rx:Prescription={id:String(Date.now()),medName:String(data.get("name")).trim(),totalDays:Number(data.get("days")),dosesPerDay:Number(data.get("doses")),dosesGiven:[],startDate:today,notes:String(data.get("notes")),completed:false}
      record(rx.medName+" · course started",{prescriptions:[...pet.prescriptions,rx]})
    }}>
      <div className="fields">
        <label>Medication name<input name="name" type="text" pattern=".*\S.*" required/></label>
        <div className="pair"><label>Days<input name="days" type="number" inputMode="numeric" min="1" defaultValue="1" required/></label><label>Doses per day<input name="doses" type="number" inputMode="numeric" min="1" defaultValue="1" required/></label></div>
        <label>Notes<input name="notes" type="text"/></label>
      </div>
      <Submit close={close} label="Add medication"/>
    </form>:<div className="fields">
      <button className="btn quiet" onClick={()=>set(true)}><Plus/>Add medication</button>
      {[...pet.prescriptions].reverse().map(rx=><article className="course" key={rx.id}>
        <b>{rx.medName}</b><p>{displayDate(rx.startDate)} · {rx.dosesGiven.length} of {rx.totalDays*rx.dosesPerDay} doses recorded</p>
        <p>{rx.notes}</p>
        {rx.completed?<span>Course closed</span>:<div className="bar">
          <button className="btn primary" disabled={rx.dosesGiven.filter(d=>d===today).length>=rx.dosesPerDay} onClick={()=>update(rx)}><Check/>Log dose</button>
          <button className="link" onClick={()=>end===rx.id?update(rx,true):setEnd(rx.id)}>{end===rx.id?"Confirm end":"End course"}</button>
        </div>}
      </article>)}
    </div>}
  </Dialog>
}

