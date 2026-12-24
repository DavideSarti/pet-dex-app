"use client"
import {useState,useEffect,useRef} from "react"
import { LayoutDashboard, LayoutGrid, NotebookText, Database, ChevronDown, Download, Upload, Plus, Pencil, Palette, CakeSlice, VenusAndMars, Info, ArrowRight, ArrowLeft, ChevronRight, Trash2, Check, X } from "lucide-react"
import type {AnimalProfile,HealthLogEntry} from "../gecko-dex/types"
import { Habitat } from "./portrait"
import { GeckoMark } from "./gecko-mark"
import { bornDate, chronological, day, displayDate, localDate, logDate, relative, saveWeight } from "./calendar"
import { load, persist, parseBackup, backup, newGecko } from "./storage"
import { Dialog, Customize, EditProfile, WeightForm } from "./editors"
import { Badge, controls, Feed, LogList, Medication, SimpleCare, titleCase, type Action, type LastCare } from "./care"
import { WeightTrend } from "./timeline"

type Panel=Action|"correct"|"history"|"colors"|"profile"|"add"|"data"|"remove"|"restore"|"info"|"clear"
const tabs=[{name:"Overview",icon:LayoutDashboard},{name:"Collection",icon:LayoutGrid},{name:"Activity",icon:NotebookText}] as const
type Tab=typeof tabs[number]["name"]
const geckoActions:Action[]=["feeding","water","weight","shed","meds"]
const beetleActions:Action[]=["feeding","weight","substrate","meds"]

function Brand(){
  return <span className="brand">
    <GeckoMark/>Herp<span>Dex</span>
  </span>
}

// Use local calendar days so a change of clocks never adds or drops a day.
function useLocalDay(){
  const [today,setToday]=useState(()=>day(localDate()))
  useEffect(()=>{
    let timer:number
    function refresh(){
      window.clearTimeout(timer)
      const now=new Date()
      setToday(day(localDate(now)))
      const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
      timer=window.setTimeout(refresh,midnight.getTime()-now.getTime())
    }
    refresh()
    // Phone browsers can suspend timers while the app is in the background.
    document.addEventListener("visibilitychange",refresh)
    window.addEventListener("pageshow",refresh)
    window.addEventListener("focus",refresh)
    return ()=>{
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange",refresh)
      window.removeEventListener("pageshow",refresh)
      window.removeEventListener("focus",refresh)
    }
  },[])
  return today
}

function daysSince(iso:string|undefined,today:number){
  const elapsed=today-day(iso??"")
  if(!Number.isFinite(elapsed))return "Not logged"
  if(elapsed<0)return "Check date"
  return elapsed===1?"1 day ago":elapsed+" days ago"
}

function Profile({pet,lastCare,open,go}:{pet:AnimalProfile,lastCare:LastCare,open:(p:Panel)=>void,go:(tab:Tab)=>void}){
  const beetle=pet.species==="RHINO BEETLE"
  const active=pet.prescriptions.filter(r=>!r.completed).length
  const subtitle:Record<Action,string>={
    weight:Number(pet.weight)>0?Number(pet.weight)+" g":"Not logged",feeding:lastCare.feeding,shed:relative(pet.lastShed),
    meds:active?active+" active":"None active",water:lastCare.water,substrate:relative(pet.lastSubstrateChange),vet:"",note:""
  }
  const born=bornDate(pet.born)
  return <>
    <section className={"hero"+(pet.hidePicture?" no-picture":"")}>
      <Habitat animal={pet}/>
      <div className="hero-actions">
        <button aria-label="Edit profile" title="Edit profile" onClick={()=>open("profile")}><Pencil/></button>
        <button aria-label="Customize" title="Customize" onClick={()=>open("colors")}><Palette/></button>
      </div>
      <div className="bio">
        <div className="species"><span>{titleCase(pet.species)}</span>
          {(beetle?pet.stage:pet.morph)&&<><em/>{titleCase((beetle?pet.stage:pet.morph)||"")}</>}
          <button onClick={()=>open("info")} aria-label="Species information"><Info/></button>
        </div>
        <h1>{titleCase(pet.name)}</h1>
        <div className="traits"><span><CakeSlice/>{born?displayDate(born):pet.born||"Hatch date unknown"}</span><span><VenusAndMars/>{pet.sex==="?"?"Sex unknown":titleCase(pet.sex||"Unknown")}</span></div>
      </div>
    </section>
    <div className="section-title"><h2>Quick care</h2></div>
    <div className={"quick"+(beetle?" four":"")}>
      {(beetle?beetleActions:geckoActions).map(k=><button key={k} className={"care "+k} aria-label={controls[k].label+" · "+subtitle[k]} onClick={()=>open(k)}>
        <Badge kind={k}/><span className="grow"><b>{k==="meds"?<><span className="care-long">Medication</span><span className="care-short">Meds</span></>:controls[k].label}</b><small>{subtitle[k]}</small></span><Plus className="add"/>
      </button>)}
    </div>
    <div className="panels">
      <WeightTrend history={pet.weightHistory} weight={pet.weight} add={()=>open("weight")} list={()=>open("history")}/>
      <section className="surface recent"><div className="bar"><h2>Recent activity</h2><button className="link" onClick={()=>go("Activity")}>View all <ArrowRight/></button></div>
        <LogList pet={pet}/>
      </section>
    </div>
  </>
}

export function Dashboard(){
  const today=useLocalDay()
  const [pets,setPets]=useState<AnimalProfile[]|null>(null)
  const [selected,select]=useState("")
  const [tab,setTab]=useState<Tab>("Overview")
  const [panel,setPanel]=useState<Panel|null>(null)
  const [reading,setReading]=useState(0)
  const [message,setMessage]=useState("")
  const [err,setErr]=useState("")
  const [restore,setRestore]=useState<AnimalProfile[]>([])
  const [from,setFrom]=useState(""), [until,setUntil]=useState("")
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null)
  useEffect(()=>{
    try{
      const data=load()
      setPets(data)
      select(localStorage.getItem("herp-dex-selected")||"")
      if(!data.length)setTab("Collection")
    }catch{setErr("Your saved collection could not be read. No records have been changed. Check local storage access and the backup format.")}
    return ()=>{if(timer.current)clearTimeout(timer.current)}
  },[])
  if(!pets)return <main className="wrap startup"><Brand/><p>{err||"Opening collection…"}</p></main>
  const animals=pets
  const pet=animals.find(a=>a.id===selected)??animals[0]
  const close=()=>{setErr("");setPanel(null)}
  const go=(next:Tab)=>{close();setTab(next);window.scrollTo(0,0)}
  function show(text:string){
    if(timer.current)clearTimeout(timer.current)
    setMessage(text)
    timer.current=setTimeout(()=>setMessage(""),2300)
  }
  function choose(id:string){
    select(id)
    try{localStorage.setItem("herp-dex-selected",id)}catch{}
    go("Overview")
  }
  function commit(data:AnimalProfile[],notice:string){
    try{persist(data)}
    catch{setErr("The browser couldn’t save this change. Check local storage space or use a smaller photo.");return false}
    setPets(data);close();show(notice);return true
  }
  function save(a:AnimalProfile,notice="Changes saved"){
    return commit(animals.map(x=>x.id===a.id?a:x),notice)
  }
  function move(i:number,by:number){
    const copy=animals.slice()
    copy.splice(i+by,0,...copy.splice(i,1))
    commit(copy.map((p,j)=>({...p,dexNumber:j+1})),"Collection reordered")
  }
  async function importData(file?:File){
    if(!file)return
    try{setRestore(parseBackup(await file.text()));setErr("");setPanel("restore")}
    catch{setErr("Unable to read this backup. Choose a valid HerpDex JSON file. Your collection is unchanged.")}
  }
  function canAdd(){
    const total=pet.healthLog.filter(e=>logDate(e)===localDate()).length
    if(total>=50){setErr("The limit of 50 entries for today has been reached.");return false}
    return true
  }
  function record(text:string,patch:Partial<AnimalProfile>){
    if(!canAdd())return
    const entry:HealthLogEntry={type:panel as HealthLogEntry["type"],id:String(Date.now()),date:localDate(),text}
    save({...pet,...patch,healthLog:[...pet.healthLog,entry]},"Entry saved")
  }
  const lastCare={
    feeding:daysSince(pet?.lastFeed,today),
    water:daysSince(pet?.lastWaterChange,today)
  }
  const care={pet,close,record,lastCare}
  const keepLog=(e:HealthLogEntry)=>{
    if(!from&&!until)return false
    const date=logDate(e)
    return !date||(from&&date<from)||(until&&date>until)
  }
  const removeCount=panel==="clear"?pet.healthLog.length-pet.healthLog.filter(keepLog).length:0
  return <>
    <header className="top"><div className="wrap top-inner">
      <button onClick={()=>go(pet?"Overview":"Collection")} aria-label="HerpDex home"><Brand/></button>
      <nav>{tabs.map(({name,icon:Icon})=><button disabled={!pet&&name!=="Collection"} aria-current={tab===name?"page":undefined} key={name} onClick={()=>go(name)}><Icon/>{name}</button>)}</nav>
      <button aria-label="Local data" className="data-btn" onClick={()=>setPanel("data")}><Database/>Local data<ChevronDown/></button>
    </div></header>
    <main className="wrap">
      {err&&!panel&&<p role="alert">{err}</p>}
      {pet&&tab==="Overview"&&<Profile key={pet.id} pet={pet} lastCare={lastCare} open={setPanel} go={go}/>}
      {tab==="Collection"&&<>
        <div className="bar section-heading"><h1>Collection <small>{animals.length}/15</small></h1>
          <button className="btn primary" disabled={animals.length>=15} onClick={()=>setPanel("add")}><Plus/>Add gecko</button></div>
        <div className="gallery">{animals.map((a,i)=><article key={a.id} className={"surface tile"+(a.hidePicture?" without-picture":"")}>
          <button className="tile-open" onClick={()=>choose(a.id)}>
            {!a.hidePicture&&<div className="scene"><Habitat animal={a}/></div>}
            <div className="bar"><div><h2>{titleCase(a.name)}</h2><span>{titleCase(a.species)}</span></div><ChevronRight/></div>
          </button>
          <div className="bar tile-tools"><div>
            {animals.length>1&&<><button className="icon-btn" disabled={!i} aria-label="Move earlier" onClick={()=>move(i,-1)}><ArrowLeft/></button>
            <button className="icon-btn" disabled={i===animals.length-1} aria-label="Move later" onClick={()=>move(i,1)}><ArrowRight/></button></>}
          </div><button className="icon-btn" aria-label={"Delete "+a.name} onClick={()=>{select(a.id);setPanel("remove")}}><Trash2/></button></div>
        </article>)}</div>
        {!animals.length&&<div className="surface blank">Your collection is empty. Add a gecko or import a backup.</div>}
      </>}
      {pet&&tab==="Activity"&&<div className="journal">
        <div className="bar section-heading"><div><h1>Activity</h1><p>{titleCase(pet.name)} · {pet.healthLog.length} entries</p></div>
          <button className="btn primary" onClick={()=>setPanel("vet")}><Plus/>Vet note</button></div>
        <section className="surface"><LogList full pet={pet}/></section>
        <button className="link danger" onClick={()=>{setFrom("");setUntil("");setPanel("clear")}} disabled={!pet.healthLog.length}><Trash2/>Delete activity</button>
      </div>}
    </main>
    {panel==="add"&&<EditProfile creating animal={newGecko(animals.length)} close={close} save={a=>{if(commit([...animals,a],"Gecko added"))choose(a.id)}}/>}
    {panel==="profile"&&<EditProfile animal={pet} close={close} save={a=>save(a)}/>}
    {panel==="colors"&&<Customize animal={pet} close={close} save={a=>save(a,"Appearance saved")}/>}
    {(panel==="weight"||panel==="correct")&&<WeightForm animal={pet} index={panel==="correct"?reading:undefined} close={panel==="correct"?()=>setPanel("history"):close} submit={(date,value)=>{
      try{
        if(panel==="correct") save(saveWeight(pet,{date,value},reading),"Measurement updated")
        else if(canAdd()) save(saveWeight(pet,{date,value}),"Weight saved")
      }catch(e){setErr((e as Error).message)}
    }}/>}
    {panel==="history"&&<Dialog title="Weight history" close={close}>
      <div className="measurements">
        {chronological(pet.weightHistory).reverse().map(w=><div className="bar" key={w.index}><span style={{flex:1}}>{displayDate(w.date)}</span><b>{w.value} g</b><button className="icon-btn" aria-label={"Edit "+w.value+" g on "+displayDate(w.date)} onClick={()=>{setReading(w.index);setPanel("correct")}}><Pencil/></button></div>)}
        {!pet.weightHistory.length&&<p>No measurements yet.</p>}
        {pet.weightHistory.length!==chronological(pet.weightHistory).length&&<p>Some readings lack a valid date or weight. They remain in the backup.</p>}
      </div>
      <button className="btn primary" onClick={()=>setPanel("weight")}><Plus/>Log weight</button>
    </Dialog>}
    {panel==="feeding"&&<Feed {...care}/>}
    {panel==="meds"&&<Medication {...care}/>}
    {(panel==="shed"||panel==="water"||panel==="vet"||panel==="substrate")&&<SimpleCare {...care} kind={panel}/>}
    {panel==="info"&&<Dialog title={titleCase(pet.species)} close={close}>
      {pet.species==="RHINO BEETLE"?<p>{pet.subspecies||"Dynastinae"} · {pet.stage} · {pet.substrate}</p>:<>
        <img className="map" src="/images/world-map.svg" alt="Native range of the leopard gecko"/>
        <p><i>Eublepharis macularius</i></p><p>Leopard geckos live in rocky grasslands and dry regions of South Asia. They are most active around dawn and dusk and have moveable eyelids.</p>
      </>}
    </Dialog>}
    {panel==="data"&&<Dialog title="Local data" close={close}>
      <p>Records stay in this browser on this device. Export a backup before moving the app or clearing browser data.</p>
      <div className="fields"><button className="btn primary" onClick={()=>backup(animals)}><Download/>Export JSON backup</button>
      <label className="btn quiet upload"><Upload/>Import backup<input type="file" accept=".json,application/json" onChange={e=>{importData(e.target.files?.[0]);e.target.value=""}}/></label></div>
    </Dialog>}
    {panel==="restore"&&<Dialog title="Replace collection?" close={close}>
      <p>This backup contains {restore.length} animals. Importing it will replace all {animals.length} current profiles and their records.</p>
      <div className="actions"><button className="btn quiet" onClick={close}>Cancel</button><button className="btn primary" onClick={()=>{if(commit(restore,"Backup restored")){if(restore.length)choose(restore[0].id);else go("Collection")}}}>Replace collection</button></div>
    </Dialog>}
    {panel==="remove"&&<Dialog title={"Delete "+titleCase(pet.name)+"?"} close={close}>
      <p>This permanently deletes this profile and all its measurements and activity.</p>
      <div className="actions"><button className="btn quiet" onClick={close}>Cancel</button><button className="btn red" onClick={()=>commit(animals.filter(a=>a.id!==pet.id).map((a,i)=>({...a,dexNumber:i+1})),"Profile deleted")}>Delete profile</button></div>
    </Dialog>}
    {panel==="clear"&&<Dialog title="Delete activity" close={close}>
      <p>Leave both dates blank to delete all activity for {titleCase(pet.name)}. Separate weight history and care dates are retained.</p>
      <div className="pair"><label>From<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
        <label>To<input type="date" value={until} onChange={e=>setUntil(e.target.value)}/></label></div>
      <div className="actions"><button className="btn quiet" onClick={close}>Cancel</button><button className="btn red" disabled={!removeCount} onClick={()=>save({...pet,healthLog:pet.healthLog.filter(keepLog)},"Entries removed")}>Delete {removeCount} permanently</button></div>
    </Dialog>}
    {panel&&err&&<Dialog title="Couldn’t save" close={()=>setErr("")}><p role="alert">{err}</p></Dialog>}
    {message&&<div role="status" className="toast"><Check/>{message}<button aria-label="Dismiss" onClick={()=>setMessage("")}><X/></button></div>}
  </>
}

