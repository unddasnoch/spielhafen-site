const image='ghcr.io/unddasnoch/spielhafen@sha256:98c70ca4efb1572af86a4985043f12be285fe274dba3b8b430843e329b40442e';
const flags='--user=0:0 --cap-drop=ALL --cap-add=CHOWN --cap-add=SETUID --cap-add=SETGID --cap-add=FOWNER --security-opt=no-new-privileges:true';
const systems={
  unraid:['Unraid','Docker → Add Container','M3 4h18v6H3zM3 14h18v6H3zM6 7h3M6 17h3'],
  casaos:['CasaOS','App Store','M3 11l9-8 9 8v10H3zM9 21v-8h6v8'],
  windows:['Windows','Docker Desktop','M3 5l8-1v7H3zM14 4l7-1v8h-7zM3 14h8v6l-8-1zM14 14h7v7l-7-1z'],
  linux:['Debian / Ubuntu','Linux','M3 4h18v16H3zM7 9l3 3-3 3M13 15h4'],
  compose:['Docker Compose','compose.yaml','M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5'],
  vps:['VPS','SSH','M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM9 12l2 2 4-5']
};
const initial=location.hash.replace(/^#install-?/,'').split('-')[0];
let os=['debian','ubuntu'].includes(initial)?'linux':Object.hasOwn(systems,initial)?initial:'';
const code=text=>`<div class="snippet"><pre>${text.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre><button class="copy">${t('Kopieren','Copy')}</button></div>`;
main.className='wrap onboard';
main.innerHTML=intro('Spielhafen 1.25.0 · Docker',t('Dein Panel. Dein Start.','Your panel. Your way.'),t('Starte mit dem Panel. Welche Spiele dazukommen, entscheidest du später.','Start with the panel. Decide which games to add later.'))+
`<section class="budget"><small>${t('Nur das Panel · empfohlene Reserve','Panel only · suggested allocation')}</small>
<div class="specs"><div><b>1 vCPU</b>Linux · x86-64</div><div><b>256 MiB</b>RAM</div><div><b>1 GB</b>${t('freier Speicher','free disk space')}</div></div>
<p>${t('Spielserver brauchen zusätzlich RAM, CPU und Platz für Welten und Backups. Plane das dort ein, wo sie laufen. Läuft ein Spiel auf einem anderen Rechner, braucht es dort die Ressourcen.','Game servers need extra RAM, CPU and space for worlds and backups. Budget for those on the machine running the game, even if it’s a different computer.')}</p>
<details><summary>${t('Was verbraucht ein leeres Panel?','What does an empty panel use?')}</summary><p>${t('Zwei Tests mit Docker Desktop ohne Spielserver: 79–82 MiB RAM im Leerlauf, 476 MB Docker-Image. Die Werte oben sind Planungswerte, keine garantierten Mindestwerte. Docker, Betriebssystem und Updates brauchen eigenen Platz. Die zentrale Verwaltung weiterer Hosts ist Teil der 2.0-Vorschau.','Two Docker Desktop tests without games: 79–82 MiB idle RAM, 476 MB Docker image. The figures above are estimates, not guaranteed minimums. Allow for Docker, the OS and updates separately. Central management of other hosts is part of the 2.0 preview.')}</p>${link('games',t('Bedarf je Spiel ansehen','View game requirements')+' →')}</details></section>
<section id="choose"><h2>${t('Wo soll das Panel laufen?','Where will your panel run?')}</h2>
<div class="systems">${Object.entries(systems).map(([id,[label,sub,d]])=>`<button data-os="${id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${label}<em>${sub}</em></span></button>`).join('')}</div></section>
<section id="guide" hidden></section>`;
const privateIP=ip=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)&&ip.split('.').length===4&&ip.split('.').every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&+n<256);
const socket='/var/run/docker.sock';
const root='/mnt/user/appdata/spielhafen';
function unraid(ip,port){
  const fields=[
    ['Port','WebUI','3000',port,'tcp'],['Variable','Panel Host','PANEL_PUBLIC_HOST',`${ip}:${port}`],
    ['Variable','Panel Port','PANEL_PUBLIC_PORT',port],['Variable','Panel Bind','PANEL_PUBLIC_BIND','0.0.0.0'],
    ['Variable','LAN IP','GAME_LAN_IP',ip],['Path','Panel Data','/data',root+'/data','rw'],
    ['Path','Panel Keys','/keys',root+'/keys','rw'],['Path','Docker Socket',socket,socket,'rw']
  ];
  const base=[['Name','Spielhafen'],['Repository',image],['Network Type','bridge'],['Privileged','OFF'],['WebUI','http://[IP]:[PORT:3000]/'],['Extra Parameters',flags],['Post Arguments','node nas.mjs']];
  const xml=`<?xml version="1.0" encoding="UTF-8"?>
<Container version="2">
  <Name>Spielhafen</Name><Repository>${image}</Repository><Network>bridge</Network>
  <Shell>sh</Shell><Privileged>false</Privileged><Project>${repo}</Project>
  <WebUI>http://[IP]:[PORT:3000]/</WebUI><Icon>https://unddasnoch.github.io/spielhafen-site/mark.svg</Icon>
  <ExtraParams>${flags}</ExtraParams><PostArgs>node nas.mjs</PostArgs>
${fields.map(([type,name,target,value,mode])=>`  <Config Name="${name}" Target="${target}" Default="${value}" Type="${type}" Mode="${mode||''}" Display="always" Required="true" Mask="false">${value}</Config>`).join('\n')}
</Container>`;
  return `<a class="btn" id="xml" download="my-Spielhafen.xml" href="data:application/xml;charset=utf-8,${encodeURIComponent(xml)}">${t('XML-Vorlage laden','Download XML template')} ↓</a>
  <p>${t('In der Dateiverwaltung unter Flash hier ablegen:','In the file manager, save it on Flash under:')}</p>${code('/boot/config/plugins/dockerMan/templates-user/')}
  <p>Docker → Add Container → Template → User templates → Spielhafen → Apply</p>
  <details><summary>${t('Kein Upload möglich? Formular manuell ausfüllen','Can’t upload? Fill out the form manually')}</summary>
  <p>Docker → Add Container → Advanced View</p>${base.map(([k,v])=>`<b>${k}</b>${code(v)}`).join('')}
  <p>Add another Path, Port, Variable, Label or Device</p>${fields.map(([type,name,target,value,mode])=>`<b>${type} · ${name} · ${target} ${mode||''}</b>${code(value)}`).join('')}</details>`;
}
function compose(ip,port,casa){
  const dir='/DATA/AppData/spielhafen';
  return `name: spielhafen
services:
  panel:
    image: ${image}
    restart: unless-stopped
    user: "0:0"
    command: ["node", "nas.mjs"]
    cap_drop: [ALL]
    cap_add: [CHOWN, SETUID, SETGID, FOWNER]
    security_opt: ["no-new-privileges:true"]
    ports: ["${ip}:${port}:3000"]
    environment:
      PANEL_PUBLIC_BIND: "${ip}"
      PANEL_PUBLIC_PORT: "${port}"${casa?`
      PANEL_PUBLIC_HOST: "${ip}:${port}"
      GAME_LAN_IP: "${ip}"`:''}
    volumes:
      - ${casa?dir+'/data':'data'}:/data
      - ${casa?dir+'/keys':'keys'}:/keys
      - ${socket}:${socket}
${casa?`x-casaos:
  main: panel
  scheme: http
  port_map: "${port}"`:`volumes:
  data:
  keys:`}`;
}
function guide(scroll){
  const area=$('#guide'),nas=['unraid','casaos'].includes(os),isXML=os==='unraid',vps=os==='vps';
  document.querySelectorAll('[data-os]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.os===os)));
  area.hidden=false;
  const prompt=isXML?'Docker → Add Container':nas?t('App Store → Eigene Installation → Import','App Store → Custom Install → Import'):os==='windows'?'Docker Desktop → PowerShell':os==='compose'?'Docker Compose':vps?'VPS · SSH':'Debian / Ubuntu';
  const dockerRun=`docker run -d --name spielhafen-panel --restart unless-stopped ${flags} -p 127.0.0.1:3000:3000 -e PANEL_PUBLIC_BIND=127.0.0.1 -e PANEL_PUBLIC_PORT=3000 -v spielhafen_data:/data -v spielhafen_keys:/keys -v ${socket}:${socket} ${image} node nas.mjs`;
  area.innerHTML=`<small>${systems[os][0]} · ${t('Neuinstallation','New installation')}</small>
  <p class="safety">${t('Nur leere Datenordner verwenden. Der Docker-Zugriff gibt dem Panel Kontrolle über den Rechner. Panelport privat halten.','Use empty data directories only. Docker access gives the panel control over the host. Keep the panel port private.')}</p>
  <div class="steps"></div><div id="instruction"></div><div class="walk"><button id="back">← ${t('Zurück','Back')}</button><button class="btn" id="next">${t('Weiter','Next')} →</button></div>`;
  const steps=[
    [prompt,nas?`<p>${t('Gib die lokale IP deines NAS ein. Sie bleibt im Browser. Wähle einen freien Port.','Enter your NAS address. It stays in your browser. Choose a free port.')}</p>
      <div class="nas-fields"><label>NAS IPv4<input id="ip" inputmode="decimal" placeholder="192.168.1.50"></label><label>Port<input id="port" inputmode="numeric" maxlength="5" value="3000"></label></div><p id="validation" role="status"></p>`:
      `<p>${os==='windows'?t('Starte Docker Desktop mit Linux-Containern. Öffne PowerShell.','Start Docker Desktop using Linux containers. Open PowerShell.'):vps?t('Melde dich per SSH mit Schlüssel an. Prüfe den Hostschlüssel. Port 3000 bleibt in der Firewall geschlossen.','Use SSH key login and verify the host key. Keep port 3000 closed in the firewall.'):t('Öffne ein Terminal auf dem Docker-Rechner.','Open a terminal on the Docker host.')}</p>
      ${code(os==='compose'?'docker compose version':'docker info')}<p>${t('Docker antwortet ohne Fehler? Dann weiter.','If Docker responds without errors, continue.')} <a href="https://docs.docker.com/get-started/get-docker/">Docker ${t('installieren','installation')} ↗</a></p>`],
    [t('Panel starten','Start the panel'),''],
    [t('Konto anlegen','Create your account'),'']
  ];
  let step=0,ip='127.0.0.1',port='3000';
  const draw=()=>{
    $('.steps').innerHTML=steps.map((s,i)=>`<span class="${i<=step?'done':''}">${i+1} · ${[t('Vorbereiten','Prepare'),t('Starten','Start'),t('Konto','Account')][i]}</span>`).join('');
    let body=steps[step][1];
    if(step===1){
      body=isXML?`<p>${t('Unraid veröffentlicht den Port auf allen Schnittstellen. Zugriff vorher auf das Heimnetz begrenzen.','Unraid publishes the port on all interfaces. Restrict access to your LAN first.')}</p>`+unraid(ip,port):
      nas?`<p>${t('Als Docker Compose importieren. Prüfe vor dem Start die Ordner unter /DATA/AppData/spielhafen und den Port.','Import as Docker Compose. Check the folders under /DATA/AppData/spielhafen and the port before starting.')}</p>`+code(compose(ip,port,true)):
      os==='compose'?`<p>${t('In einem neuen Ordner als compose.yaml speichern.','Save as compose.yaml in a new directory.')}</p>`+code(compose(ip,port,false))+code('docker compose up -d'):
      `<p>${t('Diesen Befehl einmal ausführen. Docker lädt das Panel und startet es.','Run this command once. Docker downloads and starts the panel.')}</p>`+code(dockerRun)+(['linux','vps'].includes(os)?`<details><summary>${t('Alternativ: Installationsskript mit Git','Alternative: installation script using Git')}</summary>${code(`git clone --depth 1 --branch v1.25.0 ${repo}.git && cd spielhafen && bash install.sh --bind 127.0.0.1`)}<p>${t('Nutze danach den privaten Link aus dem Installer.','Then use the private link from the installer.')}</p></details>`:'');
      body+=`<p>${t('Erst weiter, wenn der Container läuft.','Continue once the container is running.')}</p>`;
    }
    if(step===2){
      body=(vps?`<p>${t('Auf deinem Rechner: Nutzer und Adresse ersetzen und Tunnel offen lassen.','On your computer: replace the username and address and leave the tunnel open.')}</p>${code('ssh -N -L 127.0.0.1:3000:127.0.0.1:3000 user@vps.example')}`:'')+
      `<p>${nas?t('Öffne diese Datei als Administrator in der Dateiverwaltung:','Open this file as administrator in the file manager:'):t('Lies den privaten Einrichtungscode im Terminal aus:','Read your private setup code in the terminal:')}</p>`+
      code(nas?`${isXML?root:'/DATA/AppData/spielhafen'}/data/SETUP-CODE.txt`:`${os==='compose'?'docker compose exec --user 1000 panel':'docker exec --user 1000 spielhafen-panel'} cat /data/SETUP-CODE.txt`)+
      `<p>${t('Gib den Code innerhalb von 15 Minuten im Panel ein. Erstelle dein Konto und wähle „Standard“. Fertig, sobald du den Katalog siehst.','Enter the code in the panel within 15 minutes. Create your account and choose Standard. You’re ready when the catalog appears.')}</p>
      <a class="btn" target="_blank" rel="noopener noreferrer" href="http://${ip}:${port}">${t('Panel öffnen','Open panel')} ↗</a><p>http://${ip}:${port}</p>
      <details><summary>${t('Code abgelaufen oder Panel nicht erreichbar?','Expired code or panel unavailable?')}</summary><p>${t('Starte den noch nicht eingerichteten Container neu und lies die Datei erneut. Bei einem Startfehler prüfe Port, Docker-Rechte und beide Speicherpfade. Bestehende Daten nicht überschreiben.','Restart the unconfigured container and read the file again. If startup fails, check the port, Docker permissions and both storage paths. Preserve existing data.')}</p>${preview('setup',t('Einrichtung','Setup'))}</details>`;
    }
    $('#instruction').innerHTML=`<h3 tabindex="-1">${steps[step][0]}</h3>${body}`;
    $('#back').hidden=step===0;
    $('#next').hidden=step===2;
    $('#next').disabled=false;
    if(!step&&nas){
      $('#ip').value=ip==='127.0.0.1'?'':ip;
      $('#port').value=port;
      const validate=()=>{
        ip=$('#ip').value.trim();port=$('#port').value;
        const valid=privateIP(ip)&&/^[1-9]\d{3,4}$/.test(port)&&+port>=1024&&+port<=65535;
        $('#next').disabled=!valid;
        $('#validation').textContent=valid?`http://${ip}:${port}`:!ip?'':!privateIP(ip)?t('Private IPv4-Adresse erforderlich.','Private IPv4 required.'):'Port: 1024–65535';
      };
      $('#ip').oninput=$('#port').oninput=validate;validate();
    }
    if(scroll){$('#instruction h3').focus({preventScroll:true});area.scrollIntoView({block:'start'})}
  };
  $('#next').onclick=()=>{step++;draw()};
  $('#back').onclick=()=>{step--;draw()};
  draw();
}
main.onclick=async e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.os){os=b.dataset.os;history.replaceState(null,'','#install-'+os);guide(true)}
  if(b.matches('.copy')){
    const pre=b.previousElementSibling;
    try{await navigator.clipboard.writeText(pre.textContent);b.textContent=t('Kopiert ✓','Copied ✓')}
    catch{getSelection().selectAllChildren(pre);b.textContent=t('Markiert · manuell kopieren','Selected · copy manually')}
    setTimeout(()=>b.textContent=t('Kopieren','Copy'),2000);
  }
};
if(os)guide(false);
