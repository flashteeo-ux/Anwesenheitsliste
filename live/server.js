// Cloudflare Worker. Geheimnisse bleiben auf dem Server.
const url = 'https://mwkvgukbruevpyjvqxeo.supabase.co'
const key = 'sb_publishable_TJN8C4QcA47actBqwYeTwA_15M_uxsq'
const tag = 86400000
const id = () => crypto.randomUUID()
const zufall = () => crypto.getRandomValues(new Uint32Array(1))[0]
function pruefe(ok, meldung = 'Ungültige Eingabe') {
  if (!ok) throw new Error(meldung)
}
async function datenbank(env, params = {}) {
  const res = await fetch(url+'/rest/v1/rpc/schule',{
    method:'POST',headers:{apikey:key,'Content-Type':'application/json'},
    body:JSON.stringify({schluessel:env.SCHLUESSEL,...params})
  })
  if(!res.ok) throw new Error('Datenbank nicht erreichbar')
  return res.json()
}
function antwort(data, cookie) {
  const headers = {'Cache-Control':'no-store'}
  if(cookie) headers['Set-Cookie']='eingang='+cookie+'; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=2592000'
  return Response.json(data,{headers})
}
function verbinde(d,s,now){
  let code
  do {code=String(100000+zufall()%900000)}
  while(d.sessions.some(x=>x.code===code && x.until>now))
  s.code=code
  s.until=now+300000
}
const datum=t=>new Date(t).toLocaleDateString('de-CH',{timeZone:'Europe/Zurich'})
function tafel(s) {
  return {id:s.id,title:s.title,start:s.start,end:s.end,people:s.people.map(p=>({id:p.id,name:p.name,da:p.status==='Anwesend'||!!p.pending}))}
}
export function verarbeite(db,b,teacher,token,now) {
  const a=b.action
  const d=db.data
  d.sessions=d.sessions.filter(x=>!x.end||x.end+10*tag>now)
  const owner=teacher===true?db.teacher:teacher
  const own=x=>!!owner && (x.owner||db.teacher)===owner
  const s=d.sessions.find(x=>x.id===b.session && (a==='tablet'||a==='arrive'||own(x)))
  let result={ok:true}
  if(a==='pair'){
    d.attempts=d.attempts.filter(t=>now-t<60000)
    pruefe(d.attempts.length<10,'Bitte eine Minute warten.')
    const match=d.sessions.find(x=>!x.end && x.code && x.code===b.code && x.until>now)
    if(!match){
      d.attempts.push(now)
      return {error:'Code ungültig oder abgelaufen.'}
    }
    match.token=id()
    delete match.code
    return {tablet:tafel(match),cookie:match.token}
  }
  if(a==='arrive'||a==='tablet'){
    pruefe(s && token && token===s.token,'Verbindung abgelaufen')
    if(a==='tablet') return {tablet:tafel(s),read:true}
    const p=s.people.find(x=>x.id===b.person)
    pruefe(p)
    if(p.event===b.event || p.pending?.event===b.event) return {read:true}
    const time=b.offline?Number(b.time):now
    pruefe(Number.isFinite(time)&&time>=s.created-60000&&time<=now+60000,'Uhrzeit prüfen')
    if(s.end || (p.edited && b.offline && (p.edited>=time || p.status!=='Entschuldigt'))){
      if(!p.pending) p.pending={event:b.event,time}
    }else if(!p.time){
      p.review=p.status==='Entschuldigt'||p.status==='Abwesend'
      p.status='Anwesend'
      p.time=time
      p.event=b.event
      p.credit=null
    }
    return result
  }
  pruefe(teacher,'Anmeldung erforderlich')
  if(a==='state') return {classes:d.classes.filter(own),sessions:d.sessions.filter(own).map(({token,...rest})=>({...rest,paired:!!token})),read:true}
  if(a==='class'){
    const names=b.names.map(n=>n.trim().replace(/\s+/g,' ')).filter(Boolean)
    pruefe(b.title.trim(),'Bitte einen Klassennamen eingeben.')
    pruefe(names.length<=100,'Maximal 100 Namen pro Klasse.')
    pruefe(!b.id||d.classes.some(c=>own(c)&&c.id===b.id),'Klasse wurde gelöscht.')
    pruefe(new Set(names.map(x=>x.toLowerCase())).size===names.length,'Namen prüfen. Gleiche Namen bitte mit Zusatz unterscheiden.')
    pruefe(b.title.length<=100 && names.every(n=>n.length<=100),'Pro Name sind höchstens 100 Zeichen möglich.')
    const item={owner,id:b.id||id(),title:b.title.trim(),names}
    const pos=d.classes.findIndex(c=>own(c)&&c.id===b.id)
    if(pos<0) d.classes.push(item)
    else d.classes[pos]=item
  }else if(a==='delete'){
    d.classes=d.classes.filter(c=>!own(c)||c.id!==b.id)
  }else if(a==='removeHistory'){
    pruefe(Array.isArray(b.ids)&&b.ids.length>0,'Keine Kontrolle ausgewählt.')
    const ids=new Set(b.ids)
    const selected=x=>own(x)&&!!x.end&&ids.has(x.id)
    pruefe(d.sessions.filter(selected).length===ids.size,'Verlauf geändert. Bitte neu öffnen.')
    d.sessions=d.sessions.filter(x=>!selected(x))
    result.removed=ids.size
  }else if(a==='start'){
    const c=d.classes.find(c=>own(c)&&c.id===b.id)
    pruefe(c && c.names.length,'Bitte zuerst Namen hinzufügen.')
    pruefe(Number.isFinite(b.start) && datum(now)===datum(b.start),'Startzeit für heute wählen.')
    pruefe(b.lesson?.trim()&&b.lesson.length<=100,'Bitte eine Lektion eingeben.')
    const existing=d.sessions.find(x=>own(x)&&!x.end && (x.classId?x.classId===c.id:x.title===c.title) && datum(x.start)===datum(b.start) && x.lesson.toLowerCase()===b.lesson.trim().toLowerCase())
    if(existing)return {id:existing.id,existing:true,read:true}
    const neu={owner,id:id(),classId:c.id,created:now,start:b.start,title:c.title,lesson:b.lesson,people:c.names.map(name=>({id:id(),name,status:'Unbekannt'}))}
    verbinde(d,neu,now)
    d.sessions.unshift(neu)
    result.id=neu.id
  }else{
    pruefe(s,'Kontrolle nicht mehr vorhanden')
    if(a==='code'){
      pruefe(!s.end)
      verbinde(d,s,now)
      result.code=s.code
    }else if(a==='end'){
      pruefe(!s.end,'Diese Kontrolle ist bereits beendet.')
      for(const p of s.people.filter(p=>p.status==='Unbekannt')){
        const status=b.values[p.id]
        pruefe(['Anwesend','Abwesend','Entschuldigt'].includes(status),'Bitte alle offenen Namen prüfen.')
        p.status=status
        p.edited=now
      }
      s.end=now
      delete s.code
    }else if(a==='edit'){
      const p=s.people.find(x=>x.id===b.person)
      pruefe(p && JSON.stringify(p)===b.original,'Eintrag wurde geändert. Bitte erneut öffnen.')
      pruefe(['Anwesend','Abwesend','Entschuldigt','Unbekannt'].includes(b.status))
      pruefe(!s.end||b.status!=='Unbekannt')
      pruefe(b.credit===null||Number.isInteger(b.credit)&&b.credit>=0&&b.credit<=1440,'Minuten müssen zwischen 0 und 1440 liegen.')
      pruefe(!b.time||Number.isFinite(b.time)&&Math.abs(b.time-s.start)<tag)
      p.status=b.status
      p.time=b.status==='Anwesend'?b.time:null
      p.credit=p.status==='Anwesend'?b.credit:null
      p.note=String(b.note).slice(0,300)
      p.review=false
      p.edited=now
      if(p.pending){
        pruefe(['keep','take'].includes(b.choice),'Bitte Konflikt klären')
        if(b.choice==='take'){
          p.time=p.pending.time
          p.status='Anwesend'
          p.credit=null
        }
        p.event=p.pending.event
        delete p.pending
      }
    }else throw Error('Unbekannte Aktion')
  }
  return result
}

export default {
 async fetch(req,env){
  const u=new URL(req.url)
  if(u.pathname!=='/api') return new Response(HTML,{headers:{
   'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store',
   'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'unsafe-inline'; connect-src 'self' "+url+" "+url.replace('https:','wss:')+"; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
   'Referrer-Policy':'no-referrer'
  }})
  try{
   pruefe(req.method==='POST'&&req.headers.get('origin')===u.origin&&req.headers.get('content-type')==='application/json')
   const raw=await req.text()
   pruefe(raw.length<=40000)
   const b=JSON.parse(raw)
   const token=req.headers.get('cookie')?.match(/(?:^|; )eingang=([a-f0-9-]+)/)?.[1]
   let uid
   if(!['pair','arrive','tablet','config'].includes(b.action)){
    const auth=req.headers.get('authorization')
    pruefe(auth,'Anmeldung erforderlich')
    const res=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:auth}})
    pruefe(res.ok,'Bitte erneut anmelden')
    const user=await res.json()
    pruefe(user.email_confirmed_at && user.email && user.id,'Bitte zuerst deine E-Mail-Adresse bestätigen.')
    uid=user.id
   }
   for(let i=0;i<8;i++){
    const db=await datenbank(env)
    const now=Date.now()
    
    if(b.action==='config')return antwort({url,key})
    const r=verarbeite(db,b,uid,token,now)
    if(r.read||await datenbank(env,{revision:db.version,inhalt:db.data})){
      const {cookie,...publicData}=r
      return antwort({...publicData,now},cookie)
    }
   }
   return antwort({error:'Bitte nochmals versuchen'})
  }catch(e){return antwort({error:e.message.slice(0,120)})}
 }
}
