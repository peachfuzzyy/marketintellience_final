'use client'
import { useState } from 'react'
import { SecLabel,Card,Badge,THead,TRow,SignalBadge,fmt,chgClass,chgSign,px } from './ui'

const SECTOR_COLORS = {
  'Banking':'#185FA5','REITs':'#0F6E56','Telco':'#854F0B',
  'Property':'#993C1D','Industrial':'#3C3489','Consumer':'#639922','Healthcare':'#E24B4A',
}

function SectorDot({sector}){
  return <span style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:SECTOR_COLORS[sector]||'#888',marginRight:5,verticalAlign:'middle'}}/>
}

const TABS=[
  {id:'setups',label:'Key setups'},
  {id:'200dma',label:'200DMA ranker'},
  {id:'volume',label:'High volume'},
  {id:'52w',label:'52W highs'},
  {id:'all',label:'All stocks'},
]

export default function Retail({data}){
  const [activeTab,setActiveTab]=useState('setups')
  if(!data) return null
  const {sectors={},ranked200dma=[],setupsNear200=[],highVolume=[],near52wHigh=[]}=data

  return(
    <div>
      <div style={{display:'flex',gap:6,marginBottom:14,flexWrap:'wrap'}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{
            padding:'6px 14px',fontSize:12,fontWeight:500,borderRadius:6,cursor:'pointer',
            border:'0.5px solid',fontFamily:'inherit',
            background:activeTab===t.id?'var(--orange)':'var(--white)',
            color:activeTab===t.id?'#fff':'var(--muted)',
            borderColor:activeTab===t.id?'var(--orange)':'var(--border)',
          }}>{t.label}</button>
        ))}
      </div>

      {activeTab==='setups'&&(
        <div>
          <SecLabel style={{marginTop:0}}>Near 200DMA with elevated volume (within ±3%)</SecLabel>
          <Card>
            <THead cols="110px 70px 65px 65px 70px 70px 80px 1fr">
              <span>Stock</span><span>Sector</span><span>Price</span><span>Chg%</span>
              <span>vs 200DMA</span><span>vs 6M High</span><span>Vol ratio</span><span>Signal</span>
            </THead>
            {setupsNear200.length===0&&<div style={{padding:'12px 0',fontSize:13,color:'var(--muted)'}}>No setups found</div>}
            {setupsNear200.map((s,i)=>(
              <TRow key={s.ticker} cols="110px 70px 65px 65px 70px 70px 80px 1fr" last={i===setupsNear200.length-1}>
                <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                <div style={{fontSize:11}}><SectorDot sector={s.sector}/>{s.sector}</div>
                <span>{px(s.last)}</span>
                <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                <span className={s.ma200pct>=0?'up':'dn'}>{chgSign(s.ma200pct)}</span>
                <span className={s.pctFrom6mHigh>=0?'up':'dn'}>{chgSign(s.pctFrom6mHigh)}</span>
                <span style={{color:s.volRatio>2?'var(--orange)':s.volRatio>1.5?'var(--warn)':'var(--muted)'}}>{s.volRatio?`${fmt(s.volRatio)}×`:'—'}</span>
                <SignalBadge signal={s.signal} color={s.signalColor}/>
              </TRow>
            ))}
          </Card>
        </div>
      )}

      {activeTab==='200dma'&&(
        <div>
          <SecLabel style={{marginTop:0}}>All SGX stocks ranked by % distance from 200DMA</SecLabel>
          {Object.entries(
            ranked200dma.reduce((acc,s)=>{if(!acc[s.sector])acc[s.sector]=[];acc[s.sector].push(s);return acc},{})
          ).map(([sector,stocks])=>(
            <Card key={sector} style={{marginBottom:10}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                <SectorDot sector={sector}/>
                <span style={{fontSize:13,fontWeight:600}}>{sector}</span>
              </div>
              <THead cols="110px 65px 65px 70px 70px 65px 65px 1fr">
                <span>Stock</span><span>Price</span><span>Chg%</span>
                <span>vs 200DMA</span><span>vs 50DMA</span><span>vs 6M Hi</span><span>52W %ile</span><span>Signal</span>
              </THead>
              {stocks.map((s,i)=>(
                <TRow key={s.ticker} cols="110px 65px 65px 70px 70px 65px 65px 1fr" last={i===stocks.length-1}>
                  <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                  <span>{px(s.last)}</span>
                  <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                  <span className={s.ma200pct>=0?'up':'dn'} style={{fontWeight:500}}>{chgSign(s.ma200pct)}</span>
                  <span className={s.ma50pct>=0?'up':'dn'}>{chgSign(s.ma50pct)}</span>
                  <span className={s.pctFrom6mHigh>=0?'up':'dn'}>{chgSign(s.pctFrom6mHigh)}</span>
                  <span style={{color:'var(--muted)'}}>{s.pctile!==null?`${s.pctile}%`:'—'}</span>
                  <SignalBadge signal={s.signal} color={s.signalColor}/>
                </TRow>
              ))}
            </Card>
          ))}
        </div>
      )}

      {activeTab==='volume'&&(
        <div>
          <SecLabel style={{marginTop:0}}>High volume — ratio vs 30d average ({'>'}1.5×)</SecLabel>
          <Card>
            <THead cols="110px 70px 65px 65px 80px 70px 1fr">
              <span>Stock</span><span>Sector</span><span>Price</span><span>Chg%</span>
              <span>Vol ratio</span><span>vs 200DMA</span><span>Signal</span>
            </THead>
            {highVolume.length===0&&<div style={{padding:'12px 0',fontSize:13,color:'var(--muted)'}}>No high volume stocks today</div>}
            {highVolume.map((s,i)=>(
              <TRow key={s.ticker} cols="110px 70px 65px 65px 80px 70px 1fr" last={i===highVolume.length-1}>
                <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                <div style={{fontSize:11}}><SectorDot sector={s.sector}/>{s.sector}</div>
                <span>{px(s.last)}</span>
                <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                <span style={{fontWeight:600,color:'var(--orange)'}}>{fmt(s.volRatio)}×</span>
                <span className={s.ma200pct>=0?'up':'dn'}>{chgSign(s.ma200pct)}</span>
                <SignalBadge signal={s.signal} color={s.signalColor}/>
              </TRow>
            ))}
          </Card>
        </div>
      )}

      {activeTab==='52w'&&(
        <div>
          <SecLabel style={{marginTop:0}}>Near 52-week high (within 8%)</SecLabel>
          <Card>
            <THead cols="110px 70px 65px 65px 75px 75px 70px">
              <span>Stock</span><span>Sector</span><span>Price</span><span>Chg%</span>
              <span>52W high</span><span>vs 52W hi</span><span>vs 200DMA</span>
            </THead>
            {near52wHigh.length===0&&<div style={{padding:'12px 0',fontSize:13,color:'var(--muted)'}}>No stocks near 52W high</div>}
            {near52wHigh.map((s,i)=>(
              <TRow key={s.ticker} cols="110px 70px 65px 65px 75px 75px 70px" last={i===near52wHigh.length-1}>
                <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                <div style={{fontSize:11}}><SectorDot sector={s.sector}/>{s.sector}</div>
                <span>{px(s.last)}</span>
                <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                <span style={{color:'var(--muted)'}}>{px(s.w52high)}</span>
                <span className={s.pctFrom52wHigh>=0?'up':'dn'} style={{fontWeight:500}}>{chgSign(s.pctFrom52wHigh)}</span>
                <span className={s.ma200pct>=0?'up':'dn'}>{chgSign(s.ma200pct)}</span>
              </TRow>
            ))}
          </Card>
        </div>
      )}

      {activeTab==='all'&&(
        <div>
          {Object.entries(sectors).map(([sector,stocks])=>(
            <Card key={sector} style={{marginBottom:10}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                <SectorDot sector={sector}/>
                <span style={{fontSize:13,fontWeight:600}}>{sector}</span>
                <span style={{fontSize:11,color:'var(--muted)',marginLeft:'auto'}}>{stocks.length} stocks</span>
              </div>
              <THead cols="110px 65px 65px 70px 70px 65px 65px 1fr">
                <span>Stock</span><span>Price</span><span>Chg%</span>
                <span>vs 200DMA</span><span>Vol ratio</span><span>1W</span><span>1M</span><span>Signal</span>
              </THead>
              {stocks.map((s,i)=>(
                <TRow key={s.ticker} cols="110px 65px 65px 70px 70px 65px 65px 1fr" last={i===stocks.length-1}>
                  <div><div style={{fontWeight:600,fontSize:12}}>{s.name}</div><div style={{fontSize:10,color:'var(--muted)'}}>{s.ticker}</div></div>
                  <span>{px(s.last)}</span>
                  <span className={chgClass(s.chgPct)}>{chgSign(s.chgPct)}</span>
                  <span className={s.ma200pct>=0?'up':'dn'} style={{fontWeight:500}}>{chgSign(s.ma200pct)}</span>
                  <span style={{color:s.volRatio>2?'var(--orange)':s.volRatio>1.5?'var(--warn)':'var(--muted)'}}>{s.volRatio?`${fmt(s.volRatio)}×`:'—'}</span>
                  <span className={chgClass(s.ret1w)}>{chgSign(s.ret1w)}</span>
                  <span className={chgClass(s.ret1m)}>{chgSign(s.ret1m)}</span>
                  <SignalBadge signal={s.signal} color={s.signalColor}/>
                </TRow>
              ))}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
