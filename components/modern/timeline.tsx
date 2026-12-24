import { useId, useRef, useState, useLayoutEffect } from "react"
import { ArrowUpRight, ArrowDownRight, ChevronDown, History, Plus, Scale } from "lucide-react"
import type { WeightEntry } from "../gecko-dex/types"
import { displayDate, isoDay, series } from "./calendar"

function Plot({data}:{data:ReturnType<typeof series>}) {
  const {start,end,points}=data
  const gradient=useId()
  const wrap=useRef<HTMLDivElement>(null)
  const [width,setWidth]=useState(420)
  const [hover,setHover]=useState<number|null>(null)
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([e])=>setWidth(Math.max(180,e.contentRect.width)))
    observer.observe(wrap.current!)
    return ()=>observer.disconnect()
  },[])
  const values=points.map(p=>p.value)
  const lo=values.reduce((a,b)=>Math.min(a,b)),hi=values.reduce((a,b)=>Math.max(a,b))
  const spread=hi-lo || Math.max(.2,hi*.05)
  const rough=spread/3.5
  const mag=10**Math.floor(Math.log10(rough))
  const step=([1,1.5,2,2.5,3,4,5,6,8,10].find(d=>d*mag>=rough)??10)*mag
  const bottom=Math.max(0,Math.floor((lo-step*.15)/step)*step)
  const divisions=Math.max(2,Math.ceil((hi+step*.15-bottom)/step))
  const top=bottom+divisions*step
  const number=(v:number)=>String(Number(v.toPrecision(8)))
  const left=12+7*Math.max(number(bottom).length,number(top).length,number(top-step).length)
  const w=Math.max(60,width-left-12), h=148
  const y=(n:number)=>12+(top-n)/(top-bottom)*h
  const pts=points.map(p=>({...p,px:left+p.x*w,py:y(p.value)}))
  const path=pts.map((p,i)=>(i?"L":"M")+p.px+" "+p.py).join(" ")
  const crossYear=isoDay(start).slice(0,4)!==isoDay(end).slice(0,4)
  const count=Math.min(end-start,Math.max(1,Math.floor(w/(crossYear?104:72))))
  const ticks=Array.from({length:count+1},(_,i)=>count?start+Math.round((end-start)*i/count):start)
  const selected=hover!=null?pts[hover]:null
  function nearest(x:number,yPos:number) {
    const box=wrap.current!.getBoundingClientRect()
    let dist=Infinity,index=0
    pts.forEach((p,i)=>{
      const d=Math.hypot((p.px-x+box.left)*1.6,p.py-yPos+box.top)
      if (d<dist){dist=d;index=i}
    })
    setHover(index)
  }
  return <div ref={wrap} className="plot" onPointerLeave={e=>{if(e.pointerType==="mouse")setHover(null)}} onPointerCancel={()=>setHover(null)}>
    <svg width="100%" height="196" tabIndex={0} role="group" aria-label="Weight in grams by calendar date. Tap a point or use the arrow keys to explore measurements."
      onPointerMove={e=>nearest(e.clientX,e.clientY)} onPointerDown={e=>{e.currentTarget.dataset.input=e.pointerType;e.currentTarget.focus({preventScroll:true});nearest(e.clientX,e.clientY)}}
      onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))setHover(pts.length-1)}} onBlur={()=>setHover(null)}
      onKeyDown={e=>{delete e.currentTarget.dataset.input;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
        e.preventDefault();setHover(n=>Math.max(0,Math.min(pts.length-1,(n??0)+(e.key==="ArrowLeft"?-1:1))))
      } else if (e.key==="Escape") setHover(null)}}>
      <defs><linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#24ad88" stopOpacity=".26"/><stop offset="1" stopColor="#24ad88" stopOpacity=".015"/>
      </linearGradient></defs>
      {Array.from({length:divisions+1},(_,i)=>bottom+step*i).map(v=><g key={v}>
        <line x1={left} x2={left+w} y1={y(v)} y2={y(v)} stroke="#dce8e1" strokeDasharray="4 4"/>
        <text x={left-11} y={y(v)+4} textAnchor="end">{number(v)}</text>
      </g>)}
      {ticks.map((n,i)=><text key={n} x={left+w*(start===end ? .5 : (n-start)/(end-start))} y="187"
        textAnchor={!count?"middle":i===0?"start":i===count?"end":"middle"}>{displayDate(isoDay(n),crossYear||!count)}</text>)}
      {pts.length>1&&<><path d={path+" V160 H"+pts[0].px+"Z"} fill={"url(#"+gradient+")"}/>
        <path d={path} fill="none" stroke="#148467" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round"/></>}
      {selected&&<line x1={selected.px} x2={selected.px} y1="8" y2="160" stroke="#148467" strokeDasharray="3 4"/>}
      {pts.map((p,i)=><circle key={i} data-date={p.date} cx={p.px} cy={p.py} r={i===hover?6:pts.length>50?2.5:4.5}
        fill={i===hover||i===pts.length-1?"#148467":"white"} stroke={i===hover||i===pts.length-1?"white":"#148467"} strokeWidth={pts.length>50?1:2}/>)}
    </svg>
    {selected&&<div className="tip" role="status" style={{left:Math.min(width-68,Math.max(68,selected.px)),top:selected.py>57?selected.py-62:selected.py+12}}>
      {displayDate(selected.date)}<strong>{selected.value} g</strong>
    </div>}
  </div>
}

export function WeightTrend({history,weight,add,list}:{history:WeightEntry[],weight:string,add:()=>void,list:()=>void}) {
  const [period,setPeriod]=useState(0)
  const data=series(history,period)
  const {all,points}=data
  const diff=points.length>1?Number((points.at(-1)!.value-points[0].value).toFixed(4)):null
  const value=all.at(-1)?.value ?? (Number(weight)>0?Number(weight):"—")
  return <section className="surface trend">
    <div className="bar">
      <h2>Weight trend</h2>
      <div className="range"><select aria-label="Weight period" value={period} onChange={e=>setPeriod(Number(e.target.value))}>
        <option value="0">All time</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last year</option>
      </select><ChevronDown size={15}/></div>
    </div>
    <div className="reading"><strong>{value} <small>g</small></strong>
      {diff!==null&&<span className={"delta"+(diff<0?" down":"")}>{diff!==0&&(diff>0?<ArrowUpRight/>:<ArrowDownRight/>)}{diff>0?"+":""}{diff} g</span>}
      {diff!==null&&<span>since {displayDate(points[0].date,points[0].date.slice(0,4)!==points.at(-1)!.date.slice(0,4))}</span>}
    </div>
    {points.length?<Plot key={period+":"+points.length} data={data}/>:<div className="blank">
      <Scale size={29}/><b>{all.length?"No readings in this period":"No dated measurements yet"}</b>
      {all.length?<button className="link" onClick={()=>setPeriod(0)}>Show all time</button>:<button className="link" onClick={add}><Plus/>Log a weight</button>}
    </div>}
    <div className="bar chart-footer">
      <button className="link" onClick={list}><History/>History ({all.length})</button>
      <button className="link" onClick={add}><Plus/>Log weight</button>
    </div>
  </section>
}

