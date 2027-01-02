const $=s=>document.querySelector(s);
const page=location.pathname.split('/').pop().split('.')[0]||'index';
const en=localStorage.lang==='en', t=(de,eng)=>en?eng:de;
const repo='https://github.com/unddasnoch/spielhafen';
const pages={index:t('Start','Home'),games:t('Spiele','Games'),features:t('Funktionen','Features'),install:t('Installation','Installation'),faq:'FAQ'};
const link=(id,text=pages[id],cls='')=>`<a class="${cls}" href="${id}.html" ${id===page?'aria-current="page"':''}>${text}</a>`;
const logo=link('index','<img width="37" height="37" src="mark.svg" alt="">Spielhafen','logo');
const install=link('install',t('Jetzt installieren','Install now')+' <span>↗</span>','btn');
document.documentElement.lang=en?'en':'de';
document.title=`Spielhafen · ${page==='index'?t('Deine Gameserver auf eigener Hardware','Game servers on your own hardware'):pages[page]}`;
if(page==='index'&&location.hash.startsWith('#install'))location.replace('install.html'+location.hash);
const motion=t('Bewegung reduzieren','Reduce motion');
$('header').innerHTML=`<div class="wrap bar">${logo}<nav>${Object.keys(pages).map(id=>link(id)).join('')}</nav>
<div class="tools"><button id="motion" title="${motion}" aria-label="${motion}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8h9a3 3 0 1 0-3-3M4 12h15a3 3 0 1 0-3-3M2 16h10a3 3 0 1 1-3 3"/></svg></button><button id="lang" aria-label="${t('Switch to English','Auf Deutsch wechseln')}">${t('EN','DE')}</button>${install}<button id="menu" aria-label="${t('Menü','Menu')}" aria-expanded="false">☰</button></div></div>`;
$('#lang').onclick=()=>{localStorage.lang=t('en','de');location.reload()};
$('#menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('header').classList.toggle('open'));
function reduce(){
  const off=localStorage.motion==='off'||(!localStorage.motion&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.body.classList.toggle('still',off);
  $('#motion').setAttribute('aria-pressed',off);
}
reduce();
$('#motion').onclick=()=>{localStorage.motion=document.body.classList.contains('still')?'on':'off';reduce()};
$('footer').innerHTML=`<div class="wrap bar">${logo}<a href="${repo}">GitHub ↗</a><a href="${repo}/releases">Releases ↗</a>${link('faq')}<a href="#top">↑ ${t('Nach oben','Top')}</a></div>`;
document.body.id='top';
const main=$('main');
const intro=(tag,title,sub)=>`<div class="intro"><small>${tag}</small><h1>${title}</h1><p>${sub}</p></div>`;
const preview=(id,label)=>`<button class="shot ${id}" data-img="${id}" aria-label="${label}"><img loading="lazy" src="v2-${id}${en?'-en':''}.jpg" width="1440" height="960" alt="${label}"></button>`;
const servers=preview('servers',t('Meine Server · Beispielansicht','My servers · sample data'));
const catalog=preview('catalog',t('Spielekatalog','Game catalog'));
const modal=document.createElement('dialog');
document.body.append(modal);
function show(content){
  modal.innerHTML=`<form method="dialog"><button aria-label="${t('Schließen','Close')}">×</button></form>${content}`;
  modal.showModal();
}
modal.onclick=e=>{if(e.target===modal)modal.close()};
document.addEventListener('click',e=>{
  const shot=e.target.closest('[data-img]');
  if(shot)show(`<figure>${shot.querySelector('img').outerHTML}<figcaption>${shot.ariaLabel}</figcaption></figure>`);
  const card=e.target.closest('[data-game]');
  if(card)details(games.find(g=>g.id===card.dataset.game));
});
const categories=[t('Alle','All'),'Survival','Shooter','Sandbox',t('Aufbau','Building')];
const category=id=>/^(cod|cs|tf2|arma|venice|fivem|openmp)/.test(id)?2:
  ['minecraft','bedrock','terraria','garrys-mod','hytale','core-keeper'].includes(id)?3:
  ['factorio','satisfactory','space-engineers'].includes(id)?4:1;
const variants={
  minecraft:['Vanilla','Paper','Purpur','Fabric','Forge','NeoForge','Quilt'],
  terraria:['Vanilla','tModLoader','TShock'],bedrock:['Release','Preview'],factorio:['Stable','Experimental'],fivem:['Legacy','Enhanced'],openmp:['open.mp']
};
const card=g=>`<button class="card" data-game="${g.id}"><img loading="lazy" src="games/${g.image}" alt=""><span>${g.name}<b>↗</b></span><em>${categories[category(g.id)]}${g.experimental?' · Experimental':''}</em></button>`;
const tokens={gslt:'Steam GSLT',klei:'Klei Cluster Token','cfx-registration':'Cfx.re Key','ea-token':'EA Token','server-key':'VU Server Key',session:'Hytale Session Token',identity:'Hytale Identity Token'};
function details(g){
  const icons={Paper:'paper.png',Fabric:'fabric.png',Forge:'forge.jpeg',NeoForge:'neoforge.png',Quilt:'quilt.png',Purpur:'purpur.png',TShock:'terraria-tshock.png',tModLoader:'terraria-tmodloader.jpeg'};
  if(g.id==='minecraft')icons.Vanilla='vanilla.png';
  icons['open.mp']='openmp.png';
  const extra=['arma-3','dayz','space-engineers','venice-unleashed','hytale'].includes(g.id);
  show(`<article><img src="games/${g.image}" alt=""><div><small>${categories[category(g.id)]} ${g.experimental?' · Experimental':''}</small><h2>${g.name}</h2>
    <div class="tags">${(variants[g.id]||[]).map(v=>`<span>${icons[v]?`<img src="games/${icons[v]}" alt="">`:''}${v}</span>`).join('')}</div>
    <p>${t('RAM-Vorgabe','Default RAM')}: ${g.ram} GiB${g.disk?` · ${t('Speicherplatz','Disk')}: ${g.disk} GiB`:''}</p>
    <p>${t('Richtwerte aus dem Panel. Plane Platz für Welten und Backups ein. Beachte die Lizenzhinweise bei der Einrichtung.','Panel estimates. Allow extra space for worlds and backups. Review the license terms during setup.')}</p>
    ${g.id==='dune-awakening'?'<p>Linux x86-64 · AVX2 · SSD · Funcom Self-Hosting Token</p>':''}
    ${extra?`<p>${t('Bereite die benötigten Spieldateien gemäß Panel-Anleitung vor.','Prepare the game files as instructed in the panel.')}</p>`:''}
    ${g.terms.some(k=>tokens[k])?`<p>${t('Benötigt','Required')}: ${g.terms.map(k=>tokens[k]).filter(Boolean).join(', ')}</p>`:''}
    ${['dune-awakening','space-engineers'].includes(g.id)?`<p>${t('Nur Information · keine Installation in der Vorschau.','Information only · no installation in the preview.')}</p>`:install}</div></article>`);
}
const cta=`<section class="cta"><h2>${t('Bereit für die erste Welt?','Ready for your first world?')}</h2>${install}</section>`;
if(page==='index'){
  document.body.classList.add('showcase');
  const screens=[['servers',t('Meine Server','My servers')],['catalog',t('Katalog','Catalog')],['setup',t('Einfache Einrichtung','Easy setup')]];
  const wave=`<svg class="wave" viewBox="0 0 1600 640" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="tint"><stop stop-color="#4ef4cc"/><stop offset=".38" stop-color="#40cfff"/><stop offset=".67" stop-color="#508aff"/><stop offset="1" stop-color="#ae7cff"/></linearGradient></defs>
  ${[0,1].map(k=>`<g stroke="url(#tint)" fill="none">${Array.from({length:34},(_,i)=>`<path opacity="${.1+i*.012}" d="M-30 ${95+i*7+k*95} C285 ${580-i*11} 370 ${310+i*9} 800 520 S1310 ${40+i*12} 1630 ${258-i*5+k*120}"/>`).join('')}</g>`).join('')}</svg>`;
  const featured=['valheim','minecraft','palworld','cs2','terraria','rust','factorio','satisfactory'];
  const picks=[...featured.map(id=>games.find(g=>g.id===id)),...games.filter(g=>![...featured,'dune-awakening','space-engineers'].includes(g.id))];
  main.innerHTML=`<section class="hero">${wave}<div class="sky"></div><div class="heroText">
  <a class="release" href="https://github.com/unddasnoch/spielhafen/releases/tag/v${release.version}"><i></i>Spielhafen ${release.version} <span>·</span> Release ↗</a>
  <h1>${t('Deine Gameserver.','Your game servers.')}<br><u>${t('Dein Heimathafen.','Your home port.')}</u></h1>
  <p>${t('Behalte Serverstatus, Auslastung und Spieladressen im Blick. Plane neue Welten im Katalog und speichere deine Einstellungen als Entwurf.','Track server status, resource usage and game addresses. Plan new worlds in the catalog and save your settings as drafts.')}</p>
  <div class="actions">${link('install',t(`${release.version} installieren`,`Install ${release.version}`)+' <span>↗</span>','btn')}<a class="btn alt" href="#spiele">${t('Spiele entdecken','Explore games')} ↓</a></div></div>
  <div class="stage" id="demo"><div class="switcher">${screens.map(([,label],i)=>`<button aria-pressed="${!i}">${label}</button>`).join('')}</div>
  <div class="glass">${screens.map(([id,label],i)=>`<button class="shot" data-img="${id}" aria-label="${label} · ${t('Vergrößern','Enlarge')}" ${i?'hidden':''}><img src="v2-${id}${en?'-en':''}.jpg" width="1440" height="960" alt="${label}" fetchpriority="${i?'low':'high'}"></button>`).join('')}</div>
  <p class="note">Spielhafen ${release.version} · ${t('Vorschau mit Beispieldaten','Preview with sample data')}</p></div></section>
  <section class="wrap block" id="spiele"><small>${t('Spielekatalog','Game catalog')} / ${games.length}</small>
  <div class="line"><h2>${t('Games im Angebot','Featured games')}</h2>${link('games',t('Alle Spiele','All games')+' →')}</div>
  <div class="carousel"><div class="spotlight"></div>
  <div class="playback"><button aria-label="${t('Vorheriges Spiel','Previous game')}">←</button><button id="autoplay"></button><button aria-label="${t('Nächstes Spiel','Next game')}">→</button></div>
  <div class="reel">${picks.map(g=>`<button aria-label="${g.name}"><img loading="lazy" src="games/${g.image}" alt=""></button>`).join('')}</div></div></section>
  <section class="wrap block" id="panel"><small>${t('So geht’s','How it works')}</small><h2>${t('Vom Rechner zur Spielwelt','From computer to game world')}</h2>
  <div class="three">${[[t('Panel installieren','Install the panel'),t('Wähle dein System und folge der Anleitung für Docker.','Choose your system and follow the Docker guide.')],[t('Spiel wählen','Pick a game'),t('Lege Servername, Spielerzahl und passende Regeln fest.','Pick a server name, player limit and rules.')],[t('Entwurf speichern','Save a draft'),t('Deine Einstellungen bleiben gespeichert. Die Spielinstallation aus dem Katalog ist noch in Arbeit.','Your settings are saved. Game installation from the catalog is still in development.')]].map(([h,p],i)=>`<div><small>0${i+1}</small><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>${link('features',t('Das Panel ansehen','See the panel')+' →')}</section>${cta}`;
  const stage=$('.stage');
  const tabs=[...stage.querySelectorAll('.switcher button')];
  tabs.forEach((tab,i)=>tab.onclick=()=>{
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    stage.querySelectorAll('.shot').forEach((shot,j)=>shot.hidden=i!==j);
  });
  const thumbs=[...document.querySelectorAll('.reel button')];
  const reel=$('.reel'),pause=$('#autoplay'),reduced=()=>document.body.classList.contains('still');
  let current=0,timer,paused=false;
  function schedule(){
    clearTimeout(timer);
    pause.disabled=reduced();
    pause.textContent=paused||reduced()?'▶':'Ⅱ';
    pause.setAttribute('aria-label',paused||reduced()?t('Automatisch wechseln','Play slideshow'):t('Pausieren','Pause'));
    if(!paused&&!reduced()&&!document.hidden&&!modal.open&&!$('.spotlight').matches(':focus-within')){
      timer=setTimeout(()=>selectGame(current+1),5000);
    }
  }
  function selectGame(index){
    const i=current=(index+picks.length)%picks.length;
    const g=picks[i];
    thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    reel.scrollTo({left:thumbs[i].offsetLeft-(reel.clientWidth-thumbs[i].offsetWidth)/2,behavior:reduced()||i===0?'instant':'smooth'});
    $('.spotlight').innerHTML=`<img src="games/${g.image}" alt=""><div><small>${String(i+1).padStart(2,'0')} / ${picks.length} · ${categories[category(g.id)]}</small><h3>${g.name}</h3><button class="btn alt" data-game="${g.id}">${t('Anforderungen','Requirements')} ↗</button></div>`;
    schedule();
  }
  thumbs.forEach((thumb,i)=>thumb.onclick=()=>selectGame(i));
  pause.previousElementSibling.onclick=()=>selectGame(current-1);
  pause.nextElementSibling.onclick=()=>selectGame(current+1);
  pause.onclick=()=>{paused=!paused;schedule()};
  $('#motion').addEventListener('click',schedule);
  document.addEventListener('visibilitychange',schedule);
  modal.addEventListener('close',schedule);
  $('.carousel').onfocusin=schedule;
  $('.carousel').onfocusout=()=>queueMicrotask(schedule);
  selectGame(0);
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  $('.hero').onpointermove=e=>{
    if(!fine.matches||document.body.classList.contains('still'))return;
    stage.style.setProperty('--shift',`${(e.clientX/innerWidth-.5)*16}px`);
  };
  $('.hero').onpointerleave=()=>stage.style.removeProperty('--shift');
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.target===stage){
          entry.target.closest('.hero').classList.toggle('away',entry.boundingClientRect.bottom<0);
        }else if(entry.isIntersecting){
          entry.target.classList.add('arrive');
          observer.unobserve(entry.target);
        }
      }
    });
    observer.observe(stage);
    document.querySelectorAll('.block h2,.card,.three>div,.cta').forEach(el=>observer.observe(el));
  }
}
if(page==='games'){
  main.className='wrap';
  main.innerHTML=intro('Spielhafen / '+pages.games,t('Finde dein Spiel.','Find your game.'),t('Tippe einfach los. Wähle eine Karte für Varianten, Speicherbedarf und Zugänge.','Just start typing. Select a card for variants, storage and credentials.'))+
  `<input type="search" aria-label="${pages.games}" placeholder="${t('Spiele suchen','Search games')} …"><div class="filters">${categories.map((c,i)=>`<button aria-pressed="${!i}">${c}</button>`).join('')}</div><p role="status"></p><section class="grid"></section>${cta}`;
  let filter=0;
  const search=$('input');
  function render(){
    const list=games.filter(g=>(!filter||category(g.id)===filter)&&[g.name,g.id,...variants[g.id]||[]].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name));
    $('.grid').innerHTML=list.map(card).join('');
    $('[role=status]').textContent=list.length?`${list.length} ${t('Einträge','entries')}`:t('Keine Treffer. Versuche einen anderen Namen oder Filter.','No matches. Try a different name or filter.');
  }
  document.querySelectorAll('.filters button').forEach((b,i)=>b.onclick=()=>{
    $('.filters [aria-pressed=true]').setAttribute('aria-pressed','false');
    b.setAttribute('aria-pressed','true');filter=i;render();
  });
  search.oninput=render;render();
  document.addEventListener('keydown',e=>{
    if(modal.open||e.target.closest?.('input,button,textarea,select,[contenteditable]')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.key.length!==1||!e.key.trim())return;
    e.preventDefault();search.focus();search.value+=e.key;render();
  });
}
if(page==='features'){
  main.className='wrap';
  main.innerHTML=intro(`Spielhafen ${release.version} / `+pages.features,t('Eure Welten im Blick.','Your worlds at a glance.'),t('Vorschau mit Beispieldaten. Klicke auf ein Bild, um es zu vergrößern.','Preview with sample data. Select an image to enlarge it.'))+
  [
    ['servers',t('Meine Server','My servers'),t('Vergleiche Spielerzahlen, CPU und Speicher direkt in der Liste. Kopiere einzelne Spieladressen oder öffne die Details über das Zahnrad. Online zeigt den Containerstatus.','Compare player counts, CPU and storage in the list. Copy individual game addresses or use the gear to open details. Online reflects container status.'),t('Live-Status · Ressourcen · Spieler','Live status · Resources · Players')],
    ['catalog',t('Spiele & Entwürfe','Games & drafts'),t('Wähle im Katalog eine Variante, gib deiner Welt einen Namen und passe die Regeln an. Speichere den Entwurf und mach später weiter. Passwörter bleiben außerhalb des Entwurfs.','Pick a variant, name your world and set the rules. Save a draft and come back later. Passwords stay out of drafts.'),t('Favoriten · Suche · Varianten','Favorites · Search · Variants')],
    ['setup',t('Einfache Einrichtung','Easy setup'),t('Der Assistent führt dich vom privaten Einrichtungscode bis zur Systemprüfung. Du bestimmst, wie du das Panel nutzen möchtest. Bei einer Pause bleibt dein Fortschritt erhalten.','From the private setup code to the system check, the wizard guides you through your hosting choices and remembers where you left off.'),t('Konto · Betriebsmodus · Systemtest','Account · Hosting mode · System test')],
    ['system',t('Weg & Zugriff','Network & access'),t('Im Heimnetz reicht die lokale Spieladresse. Für Freunde außerhalb kommen eine manuelle Portfreigabe oder ein optionaler Tunnel infrage. Der Zugang zur Verwaltung bleibt getrennt.','Use the local game address at home. For friends elsewhere, consider manual port forwarding or an optional tunnel. Panel access stays separate.'),t('Heimnetz · Router · playit.gg','LAN · Router · playit.gg')],
    ['vault',t('Der Tresor','The vault'),t('Wähle Server und Zugang aus, um zu prüfen, ob ein Spielpasswort hinterlegt ist. So kannst du den Beitritt vorbereiten, ohne das Passwort im Klartext auf dem Bildschirm zu zeigen.','Select a server and access type to check whether a game password is stored. Prepare for players to join without displaying the password on screen.'),t('Spielpasswörter · Statusprüfung','Game passwords · Status check')],
    ['database',t('Datenbanken','Databases'),t('Deine Datenbank hat ihren eigenen Platz im Panel. Prüfe etwa bei MariaDB den Speicherverbrauch und die Adresse, bevor du nach einem Verbindungsproblem im Spiel suchst.','Databases have their own space. Check the address and storage usage of a service like MariaDB when troubleshooting a game connection.'),t('Dienststatus · Adresse · Speicher','Service status · Address · Storage')],
    ['software',t('Bots & Dienste','Bots & services'),t('Euer Discord-Bot kündigt den nächsten Spieleabend an. Ein Java-Dienst führt die Rangliste. In Spielhafen siehst du, ob beide laufen und wie viel Speicher sie neben eurem Valheim-Server brauchen.','Your Discord bot announces game night. A Java service tracks the leaderboard. See whether both are running and how much memory they use alongside your Valheim server.'),t('Selbst gehostet auf deinem Server','Self-hosted on your server')]
  ].map(([id,h,p,tags])=>`<section class="feature" id="${id}">${preview(id,h)}<div><h2>${h}</h2><p>${p}</p><strong>${tags}</strong></div></section>`).join('')+
  `<section class="more"><small>Spielhafen ${release.version}</small><h2>${t('Hinter den Kulissen','Behind the scenes')}</h2>${[
    [t('Team & Rechte','Team & permissions'),t('Lade andere mit einem Einmalcode ein. Lege für einzelne Server und Hosts fest, wer nur mitliest und wer den Betrieb steuert. Geräte lassen sich einzeln abmelden.','Invite teammates with a single-use code. Give view or control rights per server and host. Revoke individual devices.')],
    [t('Diagnose & Starthilfe','Diagnosis & recovery'),t('Bei einem belegten Port schlägt die Diagnose eine Alternative vor. Wiederholte Abstürze begrenzen weitere Startversuche. Der Diagnoseexport enthält keine Rohlogs.','Get an alternative when a port is busy. Repeated crashes limit further restarts. Diagnostic exports exclude raw logs.')],
    [t('Backups & Rückkehr','Backups & rollback'),t('Im Prüfstand werden Sicherungen verschlüsselt und vor der Wiederherstellung geprüft. Ein Rückkehrpunkt schützt den vorherigen Stand.','In testing, backups are encrypted and verified before restoration. A rollback point preserves the previous state.')],
    [t('Mehrere Hosts','Multiple hosts'),t('Ein optionaler Agent verbindet sich vom Host aus mit dem Panel. Aufträge sind an ein Ziel gebunden. Bei einem Verbindungsabbruch laufen lokale Dienste weiter.','An optional agent connects from the host to the panel. Jobs are bound to one target. Local services keep running if connectivity drops.')]
  ].map(([h,p])=>`<details><summary>${h}</summary><p>${p}</p></details>`).join('')}</section>`+cta;
}
if(page==='features'){
  main.classList.add('tour');
  const chapters=[...main.querySelectorAll('.feature')];
  $('.intro').insertAdjacentHTML('beforeend',`<div class="jump">${chapters.map(s=>`<a href="#${s.id}">${s.querySelector('h2').textContent}</a>`).join('')}</div>`);
  const observer='IntersectionObserver' in window && new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -8% 0px'});
  chapters.forEach((section,i)=>{
    const shot=section.querySelector('.shot');
    const copy=section.querySelector('div');
    if(section.id==='system'){
      const routes=[
        ['LAN',t('Heimnetz','Home LAN'),t('Im selben Netz nutzt ihr die lokale Spieladresse. Der Router braucht keine Freigabe.','On the same network, use the local game address. No forwarding required.')],
        ['Router','Router',t('Mit öffentlicher IPv4 nur den benötigten Spielport und das richtige Protokoll weiterleiten. Den Panelport privat halten.','With public IPv4, forward only the required game port and protocol. Keep the panel port private.')],
        ['VPN','VPN',t('Freunde verbinden sich über einen VPN-Client mit deinem privaten Netz.','Friends use a VPN client to join your private network.')],
        ['playit.gg','Tunnel',t('Bei CGNAT kann ein Spieltunnel helfen. Dafür brauchst du einen Agenten und eine Kontofreigabe.','Behind CGNAT a game tunnel may help. An agent and account approval are required.')]
      ];
      const demo=document.createElement('aside');
      demo.className='connections';
      demo.innerHTML=`<div>${routes.map(([label])=>`<button>${label}</button>`).join('')}</div><output></output>`;
      const buttons=[...demo.querySelectorAll('button')];
      buttons.forEach((b,k)=>b.onclick=()=>{
        buttons.forEach((other,j)=>other.setAttribute('aria-pressed',String(j===k)));
        demo.querySelector('output').innerHTML=`<span>${t('Spieler','Players')}<i></i>${routes[k][1]}<i></i>Server</span>${routes[k][2]}`;
      });
      buttons[0].click();
      copy.querySelector('p').replaceWith(demo);
      copy.querySelector('strong').textContent=t('Beispiel · Panelzugang bleibt privat','Example · Panel access stays private');
    }
    copy.insertAdjacentHTML('afterbegin',`<small>0${i+1} <span>/ 0${chapters.length}</span></small>`);
    shot.insertAdjacentHTML('beforeend',`<span aria-hidden="true">⤢</span>`);
    if(section.id==='software'){
      const fan=document.createElement('div');
      fan.className='fan';
      fan.innerHTML=`<div class="deck">
        <article><svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M12 14Q20 9 25 9L28 15H36L39 9Q47 9 52 14Q61 28 60 45Q53 51 44 54L39 47Q44 46 48 42Q32 49 16 42Q20 46 25 47L20 54Q11 51 4 45Q3 28 12 14"/><g fill="#5865f2"><ellipse cx="22" cy="33" rx="5" ry="6"/><ellipse cx="42" cy="33" rx="5" ry="6"/></g></svg><b>Discord</b><em>${t('Event-Bot','Event bot')}</em></article>
        <article><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path stroke="#ff925d" d="M28 26C11 13 43 12 33 2M36 26C26 18 42 17 42 11"/><path d="M12 33Q31 39 48 33L44 46Q31 54 17 46ZM48 34C62 30 55 44 47 44M9 52Q30 60 53 52M19 60H43"/></svg><b>Java</b><em>${t('Rangliste','Leaderboard')}</em></article>
        <article><img src="games/valheim.jpeg" alt=""><b>Valheim</b><em>${t('Spielserver','Game server')}</em></article></div>`;
      shot.before(fan);
      fan.append(shot);
      shot.classList.add('peek');
      shot.querySelector('span').textContent=t('Panel ansehen ⤢','View panel ⤢');
    }
    if(observer){
      section.classList.add('ready');
      observer.observe(section);
    }
    section.addEventListener('focusin',()=>section.classList.add('in-view'));
    shot.onpointermove=e=>{
      if(e.pointerType!=='mouse'||document.body.classList.contains('still'))return;
      const box=shot.getBoundingClientRect();
      shot.style.setProperty('--tilt',`${(e.clientX-box.left)/box.width*7-3.5}deg`);
      shot.style.setProperty('--pitch',`${3-(e.clientY-box.top)/box.height*6}deg`);
    };
    shot.onpointerleave=()=>{shot.style.removeProperty('--tilt');shot.style.removeProperty('--pitch')};
  });
}
if(page==='faq'){
  main.className='wrap narrow';
  const faq=[
    [t('Was kostet Spielhafen?','How much does Spielhafen cost?'),t('Das Panel kannst du kostenlos selbst betreiben. Hardware, Strom, Spiele und optionale externe Dienste können Kosten verursachen.','The panel is free to self-host. Hardware, power, games and optional third-party services may cost money.')],
    [t('Wo finde ich den Einrichtungscode?','Where is the setup code?'),t('Im privaten Datenordner des Panels unter /data/setup-code.txt. Der Code gilt zehn Minuten. Öffne bei Ablauf die Einrichtung erneut und lies die aktuelle Datei. Teile den Code nicht.','In the private panel data directory at /data/setup-code.txt. The code lasts ten minutes. Reopen setup after expiry and read the updated file. Keep the code private.')],
    [t('Wie können Freunde beitreten?','How can friends join?'),t('Öffne die Serverdetails und prüfe Spieladresse und Port. Für Freunde außerhalb des Heimnetzes kannst du unter System → Netzwerk ein VPN oder einen passenden Tunnel wählen. Teile nur die Spieladresse, niemals den Panelzugang.','Check the game address and port in server details. For friends outside your LAN, choose a VPN or compatible tunnel in System → Network. Share only the game address, never panel access.')],
    [t('Wie sichere ich eine Installation?','How do I back up an installation?'),t('Stoppe Panel und Spielserver vor dem Kopieren. Sichere Panel-Daten, Schlüssel und Spielvolumes getrennt und prüfe die Wiederherstellung mit Kopien. Die Serverdetails zeigen den letzten bekannten Sicherungszeitpunkt.','Stop the panel and game servers before copying. Back up panel data, keys and game volumes separately and test recovery with copies. Server details show the last known backup time.')],
    [t('Welche Systeme sind geprüft?','Which systems have been tested?'),t('Die Tests umfassen Docker Desktop mit Linux-Containern. Die vollständige Prüfung auf physischer NAS-Hardware und echte Spielbeitritte für alle Titel stehen noch aus. Experimentelle Einträge erfordern unter Umständen zusätzliche Schritte.','Testing includes Docker Desktop with Linux containers. Physical NAS testing and client joins for every title remain outstanding. Experimental entries may require additional steps.')],
    [t('Wo finde ich meinen Discord-Bot?','Where can I find my Discord bot?'),t('Unter „Bots & Dienste“ siehst du bereits eingebundene Projekte und ihren Ressourcenverbrauch.','Bots & services lists connected projects and their resource usage.')]
  ];
  main.innerHTML=intro('FAQ',t('Häufige Fragen','Frequently asked questions'),t('Kurze Antworten für den ersten Start.','Quick answers for getting started.'))+faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')+cta;
}
