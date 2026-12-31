const HTML="<!doctype html>\n<html lang=\"de-CH\">\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Anwesenheit</title>\n<style>\n*{box-sizing:border-box}\nbody{margin:0;background:#f5f7fb;color:#142945;font:16px/1.5 system-ui,sans-serif}\nheader{background:white;border-bottom:1px solid #dde4ef}\nnav,main{width:min(100% - 32px,980px);margin:auto}\nnav,.row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}\nnav{min-height:76px;padding:10px 0}\nmain{padding:36px 0}\nh1{font-size:clamp(26px,4vw,38px);letter-spacing:-1px;margin:6px 0}\nh2{font-size:21px;margin:12px 0}\np{color:#526680;margin:8px 0 20px}\nbutton,input,select,textarea{font:inherit;color:inherit;padding:12px 16px;border:1px solid #cbd6e6;border-radius:12px;background:white;min-height:48px;max-width:100%}\ninput,select,textarea,label{display:block;width:100%;margin:6px 0 15px}\nbutton{font-weight:600;cursor:pointer;overflow-wrap:anywhere}\nbutton:hover{border-color:#2459ba;box-shadow:0 3px 12px #19417915}\nbutton:disabled{opacity:.7;cursor:default}\n.primary{background:#193e84;color:white;border-color:#193e84}\n.danger{color:#a32632}\n#brand{border:0;padding:0;font-size:20px;letter-spacing:-.7px}\n#brand b,.icon{display:inline-grid;place-items:center;background:#204994;border-radius:12px;color:white;width:38px;height:38px;margin-right:8px}\nsmall,#net{display:block;font-size:14px;font-weight:500;color:#526680}\n#net{color:#16634e}\n#toast{position:sticky;top:8px;padding:12px 18px;background:#fff1ce;border:1px solid #e4c782;border-radius:10px;z-index:3}\n.box,dialog,.role{background:white;border:1px solid #d9e1ec;border-radius:20px;padding:24px;box-shadow:0 5px 20px #19355906}\ndialog,.narrow{width:min(100%,500px);margin:auto}\ndialog{width:min(94%,520px);max-height:90vh}\ndialog::backdrop{background:#112a4c72}\n.roles,.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));margin:22px 0}\n.role{text-align:left;padding:30px}\n.role strong{display:block;font-size:23px;margin:25px 0 6px}\n.role i{float:right;font-style:normal;color:#234e9e;font-size:25px}\n.icon{width:56px;height:56px;background:#e6eeff;color:#254da0}\n.role:nth-child(even) .icon{background:#ddf6ee;color:#11634d}\n.home{max-width:760px;margin:7vh auto}\n.cards{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));margin-top:20px}\n.cards button{min-height:108px;font-size:18px}\n.line{width:100%;display:grid;text-align:left;grid-template-columns:2fr 2fr 1fr 1.6fr;align-items:center;gap:10px;margin:8px 0}\n.line em{grid-column:1/-1;color:#994509;font-size:14px;font-style:normal}\n.pill{padding:5px 10px;border-radius:8px;background:#edf1f6;font-size:14px}\n.green{background:#dcf7e8;color:#105539}\n.red{background:#ffe7e7;color:#95272e}\n.blue{background:#e1edff;color:#194794}\n.orange{background:#fff0cb;color:#8b4303}\n.code{font-size:32px;letter-spacing:6px;font-weight:700}\n#clock{font-variant-numeric:tabular-nums}\n@media(max-width:620px){\n .home{margin:0}.role{padding:20px}.role strong{margin:10px 0}\n .line,.cards{grid-template-columns:1fr 1fr}\n .cards button{padding:10px;font-size:16px}\n .box{padding:16px}nav{gap:4px}#net{font-size:12px}\n}\ndialog{color:inherit}\nh2,p,.box{overflow-wrap:anywhere}\n.history{margin:4px 0;text-align:left}\n.running{background:#e5f6ef;border-color:#a8dac5;color:#105539}\n#problem{position:sticky;top:0;padding:12px;background:#ffeded;color:#922333;border-radius:10px;z-index:1}\n[aria-invalid=true]{border:2px solid #bd3939}\ndialog .row{position:sticky;bottom:0;background:white;padding:10px 0}\ndialog[aria-busy=true] form{pointer-events:none;opacity:.65}\n@media(max-width:500px){dialog,.line{padding:12px}.line{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.pill{padding:5px}.grid .row button{flex-grow:1}}\n</style>\n<header><nav><button id=\"brand\"><b>✓</b>Anwesenheit</button><span id=\"net\" role=\"status\"></span></nav></header>\n<main><div id=\"toast\" role=\"alert\" hidden></div><div id=\"view\"></div></main>\n<dialog id=\"modal\"></dialog>\n<script>\nconst $=id=>document.getElementById(id)\nconst view=$('view'), modal=$('modal')\nconst esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;').replaceAll(\"'\",\"&#39;\")\nconst btn=(text,fn,style='')=>'<button type=\"button\" class=\"'+style+'\" onclick=\"'+fn+'\">'+text+'</button>'\nconst back=()=>btn('← Zurück','home()')\nconst abbrechen=()=>btn('Abbrechen','modal.close()')\nconst input=(label,id,type,value='')=>'<label>'+label+'<input id=\"'+id+'\" type=\"'+type+'\" value=\"'+esc(value)+'\"></label>'\nconst fmt=(t,opts)=>new Date(t).toLocaleString('de-CH',{timeZone:'Europe/Zurich',...opts})\nconst zeit=t=>t?fmt(t,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'–'\nconst datum=t=>fmt(t,{day:'2-digit',month:'2-digit',year:'numeric'})\nconst minuten=(t,start)=>Math.max(0,Math.floor((t-start)/60000))\nfunction uhrzeit(tag,wert){\n if(!wert)return null\n const [h,m]=wert.split(':').map(Number)\n let t=Math.floor(tag/60000)*60000\n for(let i=0;i<2;i++){\n  const [a,b]=zeit(t).split(':').map(Number)\n  t+=((h-a)*60+m-b)*60000\n }\n return t\n}\nlet client,mode='',data,active,offset=0,code='',busy=false\nlet tablet=JSON.parse(localStorage.getItem('tafel')||'null')\nlet queue=JSON.parse(localStorage.getItem('wartend')||'[]')\nconst jetzt=()=>Date.now()+offset\nfunction meldung(text=''){\n $('toast').hidden=!text\n $('toast').textContent=text\n}\nfunction seite(name){\n applied=request\n mode=name\n $('net').textContent=''\n meldung()\n view.replaceChildren()\n if(name==='dashboard'||name==='live')$('net').textContent='Lädt …'\n}\nfunction fenster(html,action){\n modal.innerHTML='<form><div id=\"problem\" role=\"alert\" hidden></div>'+html+'</form>'\n const form=modal.querySelector('form')\n const submit=form.querySelector('.primary')\n if(submit){\n  const save=action||submit.onclick\n  submit.onclick=null\n  submit.type='submit'\n  form.onsubmit=async e=>{\n   e.preventDefault()\n   if(modal.ariaBusy==='true')return\n   modal.ariaBusy='true'\n   $('problem').hidden=true\n   const title=submit.textContent\n   submit.textContent='Bitte warten …'\n   submit.disabled=true\n   try{await save()}catch(err){fehler(err.message)}\n   finally{modal.ariaBusy='false';submit.disabled=false;submit.textContent=title}\n  }\n }\n modal.oncancel=e=>{if(modal.ariaBusy==='true')e.preventDefault()}\n if(!modal.open)modal.showModal()\n modal.scrollTop=0\n}\nfunction fehler(text,id){\n if(!modal.open)return meldung(text)\n $('problem').hidden=false\n $('problem').textContent=text\n if(id){\n  const el=$(id)\n  el.setAttribute('aria-invalid','true')\n  el.oninput=()=>el.removeAttribute('aria-invalid')\n  el.focus()\n }\n}\nasync function api(action,body={},auth=false){\n const headers={'Content-Type':'application/json'}\n if(auth){\n   const {data}=await client.auth.getSession()\n   if(!data.session)throw Error('Bitte erneut anmelden')\n   headers.Authorization='Bearer '+data.session.access_token\n }\n let res\n try{res=await fetch('/api',{method:'POST',headers,body:JSON.stringify({...body,action}),signal:AbortSignal.timeout(12000)})}catch{throw Error(\"Keine Antwort vom Server. Bitte Verbindung prüfen und erneut versuchen.\")}\n if(!res.ok)throw Error('Server nicht erreichbar')\n const r=await res.json()\n if(r.error)throw Error(r.error)\n if(r.now)offset=r.now-Date.now()\n return r\n}\nwindow.onunhandledrejection=e=>{\n const message=e.reason.message||'Verbindung prüfen'\n if(modal.open)fehler(message)\n else meldung(message)\n}\nconst icon=d=>'<span class=\"icon\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"'+d+'\"/></svg></span>'\nfunction home(){\n seite('home')\n view.innerHTML='<div class=\"home\"><h1>Willkommen</h1><p>Wie möchtest du die Anwesenheit erfassen?</p><div class=\"roles\">'+\n btn(icon('M4 21v-2a7 6 0 0 1 14 0v2M11 3a4 4 0 1 0 .01 0M17 10l2 2 4-5')+'<i>→</i><strong>Lehrperson</strong><small>Klassen verwalten und Live-Liste öffnen</small>','login()','role')+\n btn(icon('M5 2h14v20H5zM10 19h4M8 10l3 3 5-6')+'<i>→</i><strong>Eingangsgerät</strong><small>'+(tablet?'Sitzung fortsetzen':'Mit sechsstelligem Code verbinden')+'</small>','eingang()','role')+'</div></div>'\n}\n$('brand').onclick=home\nasync function login(register=false){\n seite('login')\n view.innerHTML='<div class=\"narrow box\">'+back()+'<h1>'+(register?'Konto erstellen':'Lehrperson')+'</h1><p id=\"info\">Zugang wird geprüft …</p><form id=\"login\" hidden>'+input('E-Mail','mail','email')+input(register?'Passwort · mindestens 8 Zeichen':'Passwort','pass','password')+\n (register?input('Passwort wiederholen','repeat','password'):'')+\n '<div class=\"row\"><button class=\"primary\">'+(register?'Konto erstellen':'Anmelden')+'</button>'+btn(register?'Zum Login':'Konto erstellen','login('+!register+')')+'</div></form></div>'\n const form=$('login')\n if(!client){\n  const config=await api('config')\n  if(form!==$('login'))return\n  const lib=document.createElement('script')\n  lib.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.min.js'\n  await new Promise((ok,fail)=>{lib.onload=ok;lib.onerror=()=>fail(Error('Anmeldung nicht verfügbar'));document.head.append(lib)})\n  client=supabase.createClient(config.url,config.key,{auth:{persistSession:false,detectSessionInUrl:false}})\n }\n if(form!==$('login'))return\n if((await client.auth.getSession()).data.session)return dashboard()\n $('info').textContent=register?'Gib deine E-Mail-Adresse ein und wähle ein Passwort. Dein Konto startet mit einer leeren Klassenliste.':'Melde dich an oder erstelle ein eigenes Konto.'\n form.hidden=false\n for(const el of form.querySelectorAll('input')){\n  el.required=true\n  el.autocomplete=el.id==='mail'?'email':register?'new-password':'current-password'\n }\n form.onsubmit=async e=>{\n  e.preventDefault()\n  const email=$('mail').value.trim(),password=$('pass').value\n  if(register&&password.length<8)return meldung('Bitte mindestens 8 Zeichen wählen.')\n  if(register&&password!==$('repeat').value)return meldung('Die Passwörter stimmen nicht überein.')\n  const submit=form.querySelector('.primary')\n  if(submit.disabled)return\n  submit.disabled=true\n  submit.textContent='Bitte warten …'\n  meldung()\n  try{\n   const result=register?await client.auth.signUp({email,password,options:{emailRedirectTo:'https://anwesenheit-live.flashteeo.workers.dev/'}}):await client.auth.signInWithPassword({email,password})\n   if(form!==$('login'))return\n   const err=result.error\n   if(err){\n    if(err.status===429)return meldung('Zu viele Versuche. Bitte später erneut probieren.')\n    if(err.code==='email_not_confirmed')return meldung('Bitte zuerst den Link in der Bestätigungs-E-Mail öffnen.')\n    if(err.code==='weak_password')return meldung('Bitte ein stärkeres Passwort wählen.')\n    if(err.code==='email_address_invalid'||err.code==='validation_failed')return meldung('Bitte die E-Mail-Adresse prüfen.')\n    if(register&&err.status>=500)return meldung('Bestätigung konnte nicht versendet werden. Bitte die E-Mail-Einstellungen in Supabase prüfen.')\n    return meldung(register?'Konto konnte nicht erstellt werden. Prüfe die Adresse oder versuche dich anzumelden.':'Anmeldung fehlgeschlagen. Prüfe E-Mail und Passwort.')\n   }\n   if(!result.data.session){\n    await login(false)\n    $('mail').value=email\n    $('info').textContent='Bei einer neuen Adresse erhältst du einen Bestätigungslink. Öffne ihn und melde dich anschliessend hier an. Prüfe auch den Spamordner.'\n    return\n   }\n   client.channel('stand').on('postgres_changes',{event:'UPDATE',schema:'public',table:'signal'},refresh).subscribe()\n   await dashboard()\n   if(register&&mode==='dashboard'&&data)meldung('Konto erstellt. Du kannst jetzt deine erste Klasse anlegen.')\n  }finally{\n   submit.disabled=false\n   submit.textContent=register?'Konto erstellen':'Anmelden'\n  }\n }\n}\nasync function logout(){\n home()\n data=null\n await client.removeAllChannels()\n await client.auth.signOut()\n}\nasync function dashboard(){\n seite('dashboard')\n active=null\n code=''\n await refresh()\n}\nlet request=0,applied=0\nasync function refresh(){\n if(!['dashboard','live'].includes(mode))return\n const ticket=++request\n try{\n  const r=await api('state',{},true)\n  if(ticket<=applied)return\n  applied=ticket\n  if($('net').textContent.includes('unbestätigt'))meldung()\n  if(!['dashboard','live'].includes(mode))return\n  $('net').textContent='● Verbunden'\n  if(JSON.stringify([r.classes,r.sessions])===JSON.stringify([data?.classes,data?.sessions])&&view.children.length)return\n  data=r\n  if(mode==='dashboard') overview()\n  else if(session()) liste()\n  else {if(modal.open)modal.close();dashboard()}\n }catch(e){if(ticket!==request)return;$('net').textContent='Stand unbestätigt · Verbindung prüfen';meldung(e.message)}\n}\nfunction session(){return data.sessions.find(s=>s.id===active)}\nfunction overview(){\n function verlauf(live){\n  return data.sessions.map((s,i)=>{\n   if(!!s.end===live)return ''\n   const check=s.people.some(p=>p.pending||p.review)?' · Rückfrage':''\n   return btn((live?'● Live · ':'')+esc(s.title)+' · '+datum(s.start)+' · '+esc(s.lesson)+check+(live?' →':''),'openSession('+i+')',live?'history running':'history')\n  }).join(' ')\n }\n const laufend=verlauf(true), beendet=verlauf(false)\n view.innerHTML='<div class=\"row\"><h1>Meine Klassen</h1>'+btn('Abmelden','logout()')+'</div>'+btn('+ Neue Klasse','editClass(-1)','primary')+\n (laufend?'<h2>Laufende Kontrollen</h2>'+laufend:'')+\n '<div class=\"grid\">'+data.classes.map((c,i)=>'<div class=\"box\"><h2>'+esc(c.title)+'</h2><p>'+c.names.length+' Mitglieder</p><div class=\"row\">'+\n (c.names.length?btn('Kontrolle starten','begin('+i+')','primary'):btn('Namen hinzufügen','editClass('+i+')','primary'))+\n btn('Bearbeiten','editClass('+i+')')+'</div></div>').join('')+'</div><div class=\"row\"><h2>Beendet · 10 Tage</h2>'+\n (beendet?btn('Verlauf löschen','removeHistory()','danger'):'')+'</div>'+\n (beendet||'<p>Noch keine abgeschlossenen Kontrollen.</p>')\n}\nfunction removeHistory(single){\n const targets=single?[single]:data.sessions.filter(x=>x.end)\n if(!targets.length)return\n const ids=targets.map(x=>x.id)\n const title=single?'Kontrolle löschen?':'Gesamten Verlauf löschen?'\n const info=single?esc(single.title)+' · '+datum(single.start)+' · '+esc(single.lesson):\n  'Alle abgeschlossenen Kontrollen deines Kontos ('+ids.length+')'\n const warning=targets.some(x=>x.people.some(p=>p.pending||p.review))?\n  '<p class=\"danger\">Es gibt noch ungeklärte Rückfragen.</p>':''\n fenster('<h2>'+title+'</h2><p><strong>'+info+'</strong></p>'+warning+\n  '<p>Alle zugehörigen Einträge, Zeiten und Notizen werden endgültig gelöscht. Klassen und laufende Kontrollen bleiben erhalten.</p>'+\n  '<div class=\"row\">'+abbrechen()+btn('Endgültig löschen','','primary')+'</div>',async()=>{\n    const r=await api('removeHistory',{ids},true)\n    if(!r.removed)return fehler('Löschen fehlgeschlagen. Bitte erneut versuchen.')\n    modal.close()\n    data.sessions=data.sessions.filter(x=>!ids.includes(x.id))\n    await dashboard()\n    if(mode==='dashboard'&&$('net').textContent.includes('Verbunden'))\n     meldung(r.removed===1?'Kontrolle gelöscht.':r.removed+' Kontrollen gelöscht.')\n  })\n modal.querySelector('.primary').style.background='#a32632'\n modal.querySelector('button').focus()\n}\nfunction editClass(i){\n const c=data.classes[i]||{names:[]}\n fenster('<h2>'+(c.id?'Klasse bearbeiten':'Neue Klasse')+'</h2>'+input('Klassenname','title','text',c.title)+'<label>Namen, einer pro Zeile<textarea id=\"names\" rows=\"7\" placeholder=\"Mia Frei&#10;Leo Roth\">'+esc(c.names.join('\\n'))+'</textarea></label><p>Namen kannst du auch später ergänzen. Änderungen gelten ab der nächsten Kontrolle.</p><div class=\"row\">'+abbrechen()+btn('Speichern','','primary')+(c.id?btn('Löschen','','danger'):'')+'</div>',async()=>{\n  const title=$('title').value.trim()\n  if(!title)return fehler('Bitte einen Klassennamen eingeben.','title')\n  const names=$('names').value.split('\\n').map(n=>n.trim().replace(/\\s+/g,' ')).filter(Boolean)\n  const seen=new Set()\n  for(const name of names){\n   if(seen.has(name.toLowerCase()))return fehler('Doppelter Name: '+name+'. Bitte mit einem Zusatz unterscheiden.','names')\n   seen.add(name.toLowerCase())\n  }\n  await api('class',{id:c.id,title,names},true)\n  modal.close()\n  await dashboard()\n  if(mode==='dashboard'&&data?.classes.some(x=>x.title===title))meldung(title+' gespeichert.')\n })\n if(c.id)modal.querySelector('.danger').onclick=()=>{\n  fenster('<h2>«'+esc(c.title)+'» löschen?</h2><p>Die Klasse und ihre Namensliste werden entfernt. Laufende Kontrollen bleiben offen. Beendete Kontrollen bleiben bis zum Ablauf der 10 Tage erhalten.</p><div class=\"row\">'+abbrechen()+btn('Klasse löschen','','primary')+'</div>',async()=>{\n   await api('delete',{id:c.id},true)\n   modal.close();await dashboard()\n  })\n }\n $(c.id&&!c.names.length?'names':'title').focus()\n}\nfunction begin(i){\n const c=data.classes[i]\n const lessons=data.sessions.filter(s=>(s.classId?s.classId===c.id:s.title===c.title)&&datum(s.start)===datum(jetzt())).map(s=>s.lesson.toLowerCase())\n let n=1\n while(lessons.includes('lektion '+n))n++\n fenster('<h2>'+esc(c.title)+'</h2><p>'+esc(c.names.join(' · '))+'</p>'+input('Lektion','lesson','text','Lektion '+n)+input('Beginn · '+datum(jetzt())+' · Schweizer Zeit','start','time','08:00')+'<div class=\"row\">'+abbrechen()+btn('Starten','','primary')+'</div>',async()=>{\n  const lesson=$('lesson').value.trim()\n  if(!lesson)return fehler('Bitte eine Lektion eingeben.','lesson')\n  const start=uhrzeit(jetzt(),$('start').value)\n  if(!Number.isFinite(start)||zeit(start)!==$('start').value)return fehler('Bitte eine gültige Uhrzeit eingeben.','start')\n  const r=await api('start',{id:c.id,lesson,start},true)\n  modal.close()\n  active=r.id\n  seite('live')\n  await refresh()\n  if(r.existing&&session())meldung('Diese Lektion läuft bereits. Die bestehende Kontrolle wurde geöffnet.')\n })\n}\nfunction openSession(i){\n active=data.sessions[i].id\n seite('live')\n liste()\n}\nasync function newCode(){\n const s=session()\n async function erstellen(){\n  await api('code',{session:s.id},true)\n  if(modal.open)modal.close()\n  await refresh()\n }\n if(s.paired)fenster('<h2>Gerät wechseln?</h2><p>Beim Verbinden des neuen Geräts wird das bisherige getrennt. Bitte zuerst alle Anmeldungen übertragen.</p><div class=\"row\">'+abbrechen()+btn('Code erstellen','','primary')+'</div>',erstellen)\n else {\n  const button=view.querySelector('.box button')\n  button.disabled=true\n  try{await erstellen()}finally{button.disabled=false}\n }\n}\nfunction liste(){\n const s=session()\n const pair=s.paired?'Tablet gekoppelt':'Tablet verbinden'\n view.innerHTML='<div class=\"row\">'+btn('← Klassen','dashboard()')+(s.end?btn('Kontrolle löschen','removeHistory(session())','danger'):btn('Kontrolle beenden','finish()','primary'))+'</div><h1>'+esc(s.title)+'</h1><p>'+datum(s.start)+' · '+esc(s.lesson)+' · Beginn '+zeit(s.start)+'</p>'+\n (s.end?'<p>Beendet · Automatische Löschung am '+datum(s.end+864000000)+' um '+zeit(s.end+864000000)+' Uhr.</p>':'<div class=\"row box\">'+(s.code&&s.until>jetzt()?'<div><small>Verbindungscode bis '+zeit(s.until)+'</small><strong class=\"code\">'+s.code+'</strong></div>':pair)+btn('Neuer Code','newCode()')+'</div>')+\n '<h2>Anwesenheit</h2><div id=\"rows\"></div>'\n zeichne()\n}\nfunction zeichne(){\n const s=session()\n if(!s||!$('rows'))return\n s.people.forEach((p,i)=>{\n  let row=$('person'+i)\n  if(!row){\n   row=document.createElement('button')\n   row.className='line'\n   row.id='person'+i\n   row.onclick=()=>editPerson(i)\n   $('rows').append(row)\n  }\n  const late=p.time?minuten(p.time,s.start):0\n  const status=(p.credit??late)>0?'Verspätet':p.status\n  const color={Anwesend:'green',Verspätet:'orange',Abwesend:'red',Entschuldigt:'blue'}[status]||''\n  const text=p.status==='Unbekannt'?(jetzt()>=s.start?'Seit '+minuten(jetzt(),s.start)+' Min. offen':'Noch offen'):p.time?late+' Min.'+(p.credit!=null?' · '+p.credit+' angerechnet':''):p.credit!=null?p.credit+' angerechnet':'–'\n  row.innerHTML='<strong>'+esc(p.name)+'</strong><span class=\"pill '+color+'\">'+esc(status)+'</span><span>'+zeit(p.time)+'</span><small>'+text+'</small>'+\n  (p.pending?'<em>Offline-Ankunft prüfen · '+zeit(p.pending.time)+'</em>':p.review?'<em>Doch eingetroffen · Minuten prüfen</em>':'')+(p.note?'<em>'+esc(p.note)+'</em>':'')\n })\n}\nfunction editPerson(i){\n const s=session(),p=s.people[i]\n fenster('<h2>'+esc(p.name)+'</h2>'+\n (p.pending?'<label>Nachgemeldete Ankunft '+datum(p.pending.time)+' um '+zeit(p.pending.time)+'<select id=\"choice\"><option value=\"\">Bitte entscheiden</option><option value=\"take\">Ankunft übernehmen</option><option value=\"keep\">Eintrag unten behalten</option></select></label>':'')+\n '<label>Status<select id=\"status\">'+['Anwesend','Entschuldigt','Abwesend','Unbekannt'].filter(x=>!s.end||x!=='Unbekannt').map(x=>'<option '+(p.status===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+\n input('Ankunft · Schweizer Zeit','time','time',p.time?zeit(p.time):'')+\n input('Angerechnete Minuten · leer für automatisch','credit','number',p.credit)+\n '<label>Private Notiz<textarea id=\"note\" maxlength=\"300\">'+esc(p.note)+'</textarea></label><div class=\"row\">'+abbrechen()+btn('Speichern','', 'primary')+'</div>',async()=>{\n  await api('edit',{session:s.id,person:p.id,original:JSON.stringify(p),choice:$('choice')?.value,status:$('status').value,time:$('time').value===zeit(p.time)?p.time:uhrzeit(s.start,$('time').value),credit:$('credit').value===''?null:Number($('credit').value),note:$('note').value},true)\n  modal.close();await refresh()\n })\n $('time').oninput=()=>{if($('time').value)$('status').value='Anwesend'}\n $('credit').min=0;$('credit').max=1440\n}\nfunction finish(){\n const s=session(),offen=s.people.filter(p=>p.status==='Unbekannt')\n fenster('<h2>Kontrolle beenden?</h2><p>'+(offen.length?'Bitte alle offenen Namen prüfen.':'Die Liste bleibt 10 Tage verfügbar.')+'</p>'+\n (offen.length?btn('Offene als abwesend markieren','markiereOffene()'):'')+offen.map(p=>'<label>'+esc(p.name)+'<select id=\"s'+p.id+'\"><option value=\"\">Status wählen</option><option>Anwesend</option><option>Abwesend</option><option>Entschuldigt</option></select></label>').join('')+\n '<div class=\"row\">'+abbrechen()+btn('Speichern und beenden','','primary')+'</div>',async()=>{\n  const values={}\n  for(const p of offen){\n   const id='s'+p.id\n   if(!$(id).value)return fehler('Bitte Status für '+p.name+' wählen.',id)\n   values[p.id]=$(id).value\n  }\n  await api('end',{session:s.id,values},true)\n  modal.close();await dashboard()\n })\n}\nfunction markiereOffene(){\n for(const select of modal.querySelectorAll('select')){\n  if(!select.value)select.value='Abwesend'\n  select.removeAttribute('aria-invalid')\n }\n $('problem').hidden=true\n}\nasync function eingang(){\n if(data){await logout()}\n if(tablet){seite('tablet');karten();sync();return}\n seite('pair')\n view.innerHTML='<div class=\"box narrow\">'+back()+'<h1>Eingangsgerät</h1><form id=\"connect\"><label>Sechsstelliger Code<input class=\"code\" id=\"code\" required inputmode=\"numeric\" maxlength=\"6\" pattern=\"[0-9]{6}\" autocomplete=\"off\"></label><button class=\"primary\">Verbinden</button></form></div>'\n $('connect').onsubmit=async e=>{\n  e.preventDefault()\n  const button=e.target.querySelector('button')\n  if(button.disabled)return\n  button.disabled=true\n  button.textContent='Verbinde …'\n  let r\n  try{r=await api('pair',{code:$('code').value})}\n  finally{button.disabled=false;button.textContent='Verbinden'}\n  tablet=r.tablet\n  sichern()\n  eingang()\n }\n}\nfunction sichern(){\n localStorage.setItem('wartend',JSON.stringify(queue))\n localStorage.setItem('tafel',JSON.stringify(tablet))\n localStorage.setItem('offset',String(offset))\n}\nfunction karten(){\n if(mode!=='tablet')return\n view.innerHTML='<div class=\"row\"><h1>'+esc(tablet.title)+'</h1><strong id=\"clock\">'+zeit(jetzt())+'</strong></div><p>Tippe einmal auf deinen Namen.</p><div class=\"cards\">'+tablet.people.map((p,i)=>{\n const wartet=queue.some(q=>q.person===p.id)\n return '<button '+(wartet||p.da?'disabled':'')+' class=\"'+(wartet?'orange':p.da?'green':'')+'\" onclick=\"anmelden('+i+')\">'+esc(p.name)+'<small>'+(wartet?'Lokal vorgemerkt':p.da?'✓ Angemeldet':'Antippen')+'</small></button>'\n }).join('')+'</div>'+btn('Gerät trennen','trennen()')\n}\nfunction trennen(){\n if(queue.length)return meldung('Erst ausstehende Ankünfte übertragen.')\n fenster('<h2>Gerät trennen?</h2><p>Für eine neue Verbindung benötigst du einen neuen Code.</p><div class=\"row\">'+abbrechen()+btn('Trennen','','primary')+'</div>',()=>{\n  if(queue.length)return fehler('Erst ausstehende Ankünfte übertragen.')\n  modal.close();tablet=null;sichern();home()\n })\n}\nfunction anmelden(i){\n const p=tablet.people[i]\n if(p.da||queue.some(q=>q.person===p.id))return\n queue.push({session:tablet.id,person:p.id,event:crypto.randomUUID(),time:jetzt(),offline:!navigator.onLine||queue.length>0})\n sichern();karten();sync()\n}\nasync function sync(){\n if(!tablet||busy)return\n busy=true\n const old=tablet, before=JSON.stringify(tablet),had=queue.length\n if(had&&mode==='tablet')$('net').textContent='Wird übertragen …'\n try{\n  while(queue.length){\n   const q=queue[0]\n   await api('arrive',q)\n   queue.shift()\n   sichern()\n  }\n  const r=await api('tablet',{session:tablet.id})\n  if(tablet!==old)return\n  if(queue.length)return\n  tablet=r.tablet\n  if(tablet.end&&!queue.length){\n    tablet=null;sichern()\n    if(mode==='tablet'){modal.close();home();meldung('Kontrolle beendet.')}\n    return\n  }\n  sichern()\n  if(mode==='tablet'){\n   $('net').textContent='● Verbunden'\n   meldung()\n   if(before!==JSON.stringify(tablet)||had)karten()\n  }\n }catch(e){\n  for(const q of queue)q.offline=true\n  sichern()\n  if(mode==='tablet'){\n    $('net').textContent='Offline · lokal gespeichert'\n    if(e.message==='Verbindung abgelaufen'){\n      if(!queue.length){modal.close();tablet=null;sichern();home();meldung('Verbindung abgelaufen. Bitte mit neuem Code verbinden.')}\n      else if(!modal.open)fenster('<h2>Verbindung abgelaufen</h2><p>Bitte diese Ankünfte der Lehrperson melden: '+esc(queue.map(q=>(tablet.people.find(p=>p.id===q.person)?.name||'')+' '+zeit(q.time)).join(', '))+'</p><div class=\"row\">'+abbrechen()+btn('Gemeldet und lokal löschen','','primary')+'</div>',()=>{modal.close();tablet=null;queue=[];sichern();home()})\n    }else meldung('Übertragung ausstehend. Die Anmeldung wird automatisch erneut versucht.')\n  }\n }finally{busy=false;if(!had&&queue.length)queueMicrotask(sync)}\n}\noffset=Number(localStorage.getItem('offset')||0)\nwindow.addEventListener('online',sync)\nsetInterval(()=>{if(mode==='live'){zeichne();if(session()?.code&&session().until<=jetzt()&&view.querySelector('.code'))liste()};if($('clock'))$('clock').textContent=zeit(jetzt())},1000)\nsetInterval(()=>{if(mode==='tablet'||queue.length)sync()},5000)\nsetInterval(()=>{if(mode==='live')refresh()},5000)\nsetInterval(()=>{if(mode==='dashboard')refresh()},15000)\nif(tablet)eingang()\nelse home()\n</script></html>"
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
