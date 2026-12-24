import type { AnimalProfile, WeightEntry, HealthLogEntry } from "../gecko-dex/types"

const DAY = 86400000
const pad = (n: number) => String(n).padStart(2, "0")

// Use local dates for recording. UTC day numbers keep calendar distances independent of DST.
export function localDate(d = new Date()) {
  return [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join("-")
}

export function day(iso: string) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return NaN
  const time = Date.parse(iso + "T00:00:00Z")
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === iso ? time / DAY : NaN
}

export const isoDay = (n: number) => new Date(n * DAY).toISOString().slice(0,10)
const shortDate=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",timeZone:"UTC"})
const fullDate=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})
export function displayDate(iso: string, year = true) {
  const d=day(iso)
  return Number.isFinite(d) ? (year?fullDate:shortDate).format(d*DAY) : "—"
}
export function relative(iso?: string) {
  if (!iso || !Number.isFinite(day(iso))) return "Not logged"
  const n = day(localDate()) - day(iso)
  return n === 0 ? "Today" : n === 1 ? "Yesterday" : n>1 && n<8 ? n+" days ago" : displayDate(iso,iso.slice(0,4)!==localDate().slice(0,4))
}
export function bornDate(value: string) {
  if (Number.isFinite(day(value))) return value
  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(value)
  if (!parts) return ""
  let year=+parts[3]
  if (parts[3].length===2) year+= year>+localDate().slice(2,4)?1900:2000
  const date = [year,pad(+parts[2]),pad(+parts[1])].join("-")
  return Number.isFinite(day(date))?date:""
}

export function logDate(entry: HealthLogEntry) {
  if (entry.date && Number.isFinite(day(entry.date))) return entry.date
  const id = Number(entry.id.split("-")[0])
  return id>=1e12 && id<1e14 ? localDate(new Date(id)) : ""
}
export function chronological(history: WeightEntry[]) {
  // Stable order within the same day. Never discard or invent a measurement.
  return history.map((entry,index) => ({...entry,index,day:day(entry.date)}))
    .filter(p=>Number.isFinite(p.day) && Number.isFinite(p.value) && p.value>0)
    .sort((a,b)=>a.day-b.day || a.index-b.index)
}
export function series(history: WeightEntry[], period=0, today=localDate()) {
  const all=chronological(history)
  const end=period ? day(today) : all.at(-1)?.day ?? day(today)
  const start=period ? end-period+1 : all[0]?.day ?? end
  const points=all.filter(p=>p.day>=start && p.day<=end)
    .map(p=>({...p,x:start===end ? 0.5 : (p.day-start)/(end-start)}))
  return {start,end,points,all}
}

export function saveWeight(animal: AnimalProfile, entry: WeightEntry, index?: number) {
  if (!Number.isFinite(day(entry.date)) || entry.date>localDate() || !Number.isFinite(entry.value) || entry.value<=0)
    throw Error("Enter a positive weight and a valid date up to today.")
  const previous = index===undefined ? undefined : animal.weightHistory[index]
  if(index!==undefined && !previous) throw Error("This measurement is missing.")
  const id = previous?.id ?? String(Date.now())
  const weightHistory = animal.weightHistory.slice()
  weightHistory[index ?? weightHistory.length]={date:entry.date, value:entry.value, id}
  const weight = String(chronological(weightHistory).at(-1)!.value)
  const log: HealthLogEntry = {id, type:"vet", date:entry.date, text:"WEIGHT: "+entry.value+"g LOGGED"}
  let healthLog=animal.healthLog
  if(!previous) healthLog=[...healthLog,log]
  else if(previous.id) {
    healthLog=healthLog.map(e=>e.id===previous.id && e.text.startsWith("WEIGHT:") ? log : e)
  } else {
    // Older versions used UTC dates and did not store an ID on the reading.
    // Only relink a unique match. Never guess which of two identical logs to change.
    const matching=healthLog.filter(e=>{
      const ms=Number(e.id)
      return ms>=1e12 && ms<1e14 && e.text==="WEIGHT: "+previous.value+"g LOGGED"
        && new Date(ms).toISOString().slice(0,10)===previous.date
    })
    if(matching.length===1 && animal.weightHistory.filter(w=>w.date===previous.date&&w.value===previous.value).length===1) {
      weightHistory[index!].id=matching[0].id
      healthLog=healthLog.map(e=>e===matching[0]?{...log,id:e.id}:e)
    }
  }
  return {...animal,weight,weightHistory,healthLog}
}

