import { useState,useRef,useEffect, type ReactNode } from "react"
import { Check, RotateCcw, ImagePlus, ImageOff, Ban, X, Trash2 } from "lucide-react"
import type { AnimalProfile, GeckoColors, AnimalSex, BeetleStage, HabitatName } from "../gecko-dex/types"
import { original, animalPalette, Habitat, Landscape } from "./portrait"
import { backdrops } from "./scenery"
import { bornDate, localDate } from "./calendar"

export function Dialog({title,close,children}:{title:string,close:()=>void,children:ReactNode}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const node=dialog.current!
    const viewport=window.visualViewport
    let frame=0
    function updateSize(){
      if(!viewport||viewport.scale!==1)return
      node.style.setProperty("--visible-height",viewport.height+"px")
      node.style.setProperty("--visible-bottom",viewport.offsetTop+viewport.height+"px")
      node.toggleAttribute("data-compact",viewport.height<350)
    }
    function onResize(){
      updateSize()
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(()=>{
        const field=document.activeElement
        if(field instanceof HTMLInputElement && node.contains(field)){
          field.scrollIntoView({block:"nearest",inline:"nearest"})
        }
      })
    }
    updateSize()
    node.showModal()
    viewport?.addEventListener("resize",onResize)
    viewport?.addEventListener("scroll",updateSize)
    return ()=>{
      cancelAnimationFrame(frame)
      viewport?.removeEventListener("resize",onResize)
      viewport?.removeEventListener("scroll",updateSize)
      node.close()
    }
  },[])
  return <dialog aria-label={title} ref={dialog} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="dialog-content">
      <div className="bar dialog-heading"><h2>{title}</h2><button className="icon-btn" type="button" onClick={close} aria-label="Close"><X/></button></div>
      {children}
    </div>
  </dialog>
}

export function Submit({close,label="Save changes",disabled=false}:{close:()=>void,label?:string,disabled?:boolean}){
  return <div className="actions"><button type="button" className="btn quiet" onClick={close}>Cancel</button><button type="submit" disabled={disabled} className="btn primary"><Check/>{label}</button></div>
}

type EditorProps = {animal: AnimalProfile, save:(pet:AnimalProfile)=>void, close:()=>void}
const labels:Record<keyof GeckoColors,string>={body:"Main color",eyes:"Eyes",belly:"Belly",spots:"Dots"}
const choices=["#ffc65a","#ef8739","#eb7166","#f5bcca","#ad95da","#6d94d3","#67c4bd","#77aa66","#fff1ca","#f9f8ef","#985b3e","#372d31"]

export function Customize({animal,save,close}:EditorProps) {
  const beetle=animal.species==="RHINO BEETLE"
  const [values,set]=useState(()=>animalPalette(animal))
  const [part,select]=useState<keyof GeckoColors>("body")
  const [hex,setHex]=useState(values.body)
  const [colorsChanged,setColorsChanged]=useState(false)
  const [background,setBackground]=useState<HabitatName>(animal.habitatBackground??"desert")
  const [hidden,setHidden]=useState(!!animal.hidePicture)
  const [scenes,showScenes]=useState(beetle||!!animal.hidePicture)
  function change(key:keyof GeckoColors,value:string){
    select(key);setHex(value)
    if(/^#[0-9a-f]{6}$/i.test(value)){
      set(v=>({...v,[key]:value.toLowerCase()}))
      setColorsChanged(true)
    }
  }
  const valid=/^#[0-9a-f]{6}$/i.test(hex)
  const illustration=!beetle&&(!scenes||colorsChanged)
  const preview:AnimalProfile={...animal,habitatBackground:background,hidePicture:scenes&&hidden,
    ...(illustration?{geckoColors:values,usePhoto:false}:{})}
  function saveAppearance(){
    const updated={...preview}
    if(illustration&&animal.colors){
      updated.colors={...animal.colors,skin:values.body,belly:values.belly,eyes:values.eyes,dots:values.spots}
    }
    save(updated)
  }
  return <Dialog title={beetle?"Customize picture":"Customize gecko"} close={close}>
    <form onSubmit={e=>{e.preventDefault();if(valid)saveAppearance()}}>
      {!beetle&&<div className="appearance-tabs" role="group" aria-label="Customize">
        <button type="button" aria-pressed={!scenes} onClick={()=>showScenes(false)}>Colors</button>
        <button type="button" aria-pressed={scenes} onClick={()=>{if(!valid)setHex(values[part]);showScenes(true)}}>Background</button>
      </div>}
      <div className="portrait-preview">
        {preview.hidePicture?<span><ImageOff/>No picture</span>:<Habitat animal={preview}/>}
        {!scenes&&<button type="button" className="reset" onClick={()=>{set(original);setColorsChanged(true);setHex(original[part])}}>
          <RotateCcw/>Reset
        </button>}
      </div>
      {scenes?<>
        <div className="scenery-grid" role="group" aria-label="Picture background">
          {backdrops.map(({key,label})=><button type="button" key={key} aria-pressed={!hidden&&background===key}
            onClick={()=>{setBackground(key);setHidden(false)}}>
            <span className="scenery-sample">{key==="plain"?<Ban/>:<Landscape name={key}/>}</span>
            {label}
            {!hidden&&background===key&&<i><Check/></i>}
          </button>)}
        </div>
        <label className="check hide-picture"><input type="checkbox" checked={hidden} onChange={e=>setHidden(e.target.checked)}/>No picture</label>
      </>:<>
      <div className="parts">{(Object.keys(labels) as (keyof GeckoColors)[]).map(k=>
        <button type="button" key={k} aria-pressed={k===part} onClick={()=>{select(k);setHex(values[k])}}>
          <i style={{backgroundColor:values[k]}}/>{labels[k]}
        </button>)}</div>
      <div className="color-box">
        <label className="picker"><input type="color" aria-label={labels[part]+" picker"} value={values[part]} onChange={e=>change(part,e.target.value)}/></label>
        <input aria-label={labels[part]+" hex"} className="hex" type="text" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={7} value={hex} onChange={e=>change(part,e.target.value.startsWith("#")?e.target.value:"#"+e.target.value)} />
        <span>{valid?"Custom color":"Enter #RRGGBB"}</span>
      </div>
      <div className="swatches">{choices.map(color=><button type="button" key={color} style={{backgroundColor:color}} aria-label={"Use "+color} onClick={()=>change(part,color)} aria-pressed={values[part]===color}>{values[part]===color&&<Check/>}</button>)}</div>
      </>}
      {illustration&&animal.customPhoto&&<p>Saving shows the illustration. Your photo stays available in Edit profile.</p>}
      <Submit close={close} label={scenes?"Save appearance":"Save colors"} disabled={!valid}/>
    </form>
  </Dialog>
}

export function EditProfile({animal,save,close,creating=false}:EditorProps & {creating?:boolean}){
  const [draft,set]=useState(animal)
  const [error,setError]=useState("")
  const [busy,setBusy]=useState(false)
  const beetle=draft.species==="RHINO BEETLE"
  function patch(changes:Partial<AnimalProfile>){set(p=>({...p,...changes}))}
  async function photo(file?:File) {
    if(!file)return
    setBusy(true);setError("")
    try{
      const bitmap=await createImageBitmap(file)
      const side=Math.min(bitmap.width,bitmap.height)
      const canvas=document.createElement("canvas")
      canvas.width=canvas.height=320
      canvas.getContext("2d")!.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,320,320)
      bitmap.close()
      patch({customPhoto:canvas.toDataURL("image/jpeg",.85),usePhoto:true,hidePicture:false})
    }catch{setError("Could not read this photo. Try a JPEG or PNG.")}
    finally{setBusy(false)}
  }
  return <Dialog title={creating?"Add a gecko":"Edit profile"} close={close}>
    <form onSubmit={e=>{e.preventDefault();if(draft.name.trim())save({...draft,name:draft.name.trim(),morph:draft.morph.trim()})}}>
      <div className="fields">
        <label>Name<input type="text" required autoFocus={creating} maxLength={36} placeholder="Gecko name" value={draft.name} onChange={e=>patch({name:e.target.value})}/></label>
        {beetle?<><label>Subspecies<input type="text" value={draft.subspecies||""} onChange={e=>patch({subspecies:e.target.value})}/></label>
          <label>Stage<select value={draft.stage} onChange={e=>patch({stage:e.target.value as BeetleStage})}>{["EGG","LARVA","PUPA","ADULT"].map(s=><option key={s}>{s}</option>)}</select></label></>:
          <label>Morph<input type="text" placeholder="e.g. Tangerine" value={draft.morph} maxLength={40} onChange={e=>patch({morph:e.target.value})}/></label>}
        <div className="pair">
          <label>Hatch date<input type="date" max={localDate()} value={bornDate(draft.born)} onChange={e=>patch({born:e.target.value})}/></label>
          <label>Sex<select value={draft.sex} onChange={e=>patch({sex:e.target.value as AnimalSex})}><option value="?">Unknown</option><option value="FEMALE">Female</option><option value="MALE">Male</option></select></label>
        </div>
        <div className="photo-tools">{draft.customPhoto&&<img src={draft.customPhoto} alt="Profile photo"/>}
          <label className="btn quiet upload"><ImagePlus/>{draft.customPhoto?"Replace photo":"Add photo"}<input type="file" accept="image/*" onChange={e=>photo(e.target.files?.[0])}/></label>
          {draft.customPhoto&&<button className="icon-btn" aria-label="Remove photo" type="button" onClick={()=>patch({customPhoto:undefined,usePhoto:false})}><Trash2/></button>}
        </div>
        {draft.customPhoto&&<label className="check"><input type="checkbox" checked={draft.usePhoto!==false} onChange={e=>patch({usePhoto:e.target.checked,hidePicture:false})}/>Show photo instead of illustration</label>}
        {error&&<p role="alert">{error}</p>}
      </div>
      <Submit close={close} label={creating?"Add gecko":"Save changes"} disabled={busy||!draft.name.trim()}/>
    </form>
  </Dialog>
}

export function WeightForm({animal,submit,close,index}:{animal:AnimalProfile,index?:number,submit:(date:string,value:number)=>void,close:()=>void}){
  const entry=index===undefined?undefined:animal.weightHistory[index]
  const [weight,setWeight]=useState(entry?String(entry.value):"")
  const [date,setDate]=useState(entry?.date??localDate())
  return <Dialog title={entry?"Edit measurement":"Log weight"} close={close}>
    <form onSubmit={e=>{e.preventDefault();submit(date,Number(weight))}}>
      <div className="fields">
        <label>Weight (g)<input type="number" autoFocus required step="any" min="0.001" placeholder={Number(animal.weight)>0?animal.weight:"Grams"} inputMode="decimal" enterKeyHint="done" value={weight} onChange={e=>setWeight(e.target.value)}/></label>
        <label>Measurement date<input type="date" value={date} required max={localDate()} onChange={e=>setDate(e.target.value)}/></label>
        {date&&animal.weightHistory.some((p,i)=>p.date===date && i!==index)&&<p>There’s already a reading on this date. Both will be kept.</p>}
      </div>
      <Submit close={close} label={entry?"Save changes":"Save weight"} disabled={!date||!(Number(weight)>0)}/>
    </form>
  </Dialog>
}

