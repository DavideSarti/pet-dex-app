import type {AnimalProfile} from "../gecko-dex/types"
import {chronological} from "./calendar"
import {DEFAULT_ANIMAL} from "./sample"

const key="herp-dex-animals"
export function parseBackup(text:string):AnimalProfile[] {
  const raw=JSON.parse(text)
  const items=raw?.animals??raw
  if(!Array.isArray(items)||items.length>15) throw Error("Choose a HerpDex backup with up to 15 animals.")
  const ids=new Set<string>()
  return items.map((a:AnimalProfile,i:number)=>{
    const pet={...a,id:String(a?.id??i+1),dexNumber:i+1,healthLog:a?.healthLog??[],weightHistory:a?.weightHistory??[],prescriptions:a?.prescriptions??[]}
    if(ids.has(pet.id)||!pet.id||typeof pet.name!=="string"||!pet.name.trim()||typeof pet.species!=="string"
      ||!Array.isArray(pet.weightHistory)||pet.weightHistory.some(w=>!w||typeof w.date!=="string"||typeof w.value!=="number")
      ||!Array.isArray(pet.healthLog)||pet.healthLog.some(e=>!e||typeof e.id!=="string"||typeof e.text!=="string"||!["feeding","water","shed","meds","vet","substrate","note"].includes(e.type))
      ||!Array.isArray(pet.prescriptions)||pet.prescriptions.some(rx=>!rx||!Array.isArray(rx.dosesGiven)||typeof rx.medName!=="string")
      ||["born","morph","subspecies","substrate","customPhoto"].some(k=>typeof (pet[k as keyof AnimalProfile]??"")!=="string")
      ||(pet.customPhoto&&!/^data:image\/(jpeg|png|webp|jpg|gif);base64,/i.test(pet.customPhoto)))
      throw Error("Invalid animal record "+(i+1)+". Your data has not been replaced.")
    ids.add(pet.id)
    pet.weight=String(chronological(pet.weightHistory).at(-1)?.value??pet.weight??"")
    pet.born??=""
    pet.morph??=""
    return pet
  })
}
export function load(){
  const raw=localStorage.getItem(key)
  return raw===null?[DEFAULT_ANIMAL]:parseBackup(raw)
}
export function persist(items:AnimalProfile[]){
  localStorage.setItem(key,JSON.stringify(items))
}
export function backup(items:AnimalProfile[]){
  const text=JSON.stringify({version:1,exportedAt:new Date().toISOString(),animals:items},null,2)
  const url=URL.createObjectURL(new Blob([text],{type:"application/json"}))
  const a=document.createElement("a")
  a.href=url
  a.download="herp-dex-backup-"+new Date().toISOString().slice(0,10)+".json"
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export function newGecko(index:number):AnimalProfile{
  return {id:String(Date.now()),dexNumber:index+1,name:"",species:"LEOPARD GECKO",sex:"?",morph:"",born:"",
    weight:"",lastFeed:"",lastShed:"",healthLog:[],weightHistory:[],prescriptions:[],image:"/images/gecko-normal.png"}
}
