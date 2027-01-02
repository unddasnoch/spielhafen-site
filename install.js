const image=release.previewImage;
const flags='--user=1000:1000 --cap-drop=ALL --read-only --security-opt=no-new-privileges:true';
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
main.innerHTML=intro(`Spielhafen ${release.version} · Docker`,t('Dein Panel. Dein Start.','Your panel. Your way.'),t('Installiere das Panel mit neuen Datenordnern. Deine bisherigen Server und Welten bleiben getrennt. Als Eigentümer kannst du unterstützte lokale Spielserver direkt im Katalog installieren.','Install the panel with new data directories. Existing servers and worlds stay separate. Owners can install supported local game servers directly from the catalog.'))+
`<p class="note"><strong>${t('Bestehende 1.x-Installation?','Already running 1.x?')}</strong> ${t('Vor dem nächsten Update das Image auf ghcr.io/unddasnoch/spielhafen:1.25.0 festlegen. Der Tag latest verweist jetzt auf 2.x. Verwende für 2.x neue Daten- und Schlüsselordner.','Pin ghcr.io/unddasnoch/spielhafen:1.25.0 before your next update. The latest tag now points to 2.x. Use new data and key directories for 2.x.')}</p>
<details><summary>${t('Schon auf 2.0 oder 2.1? So aktualisierst du das Panel','Already using 2.0 or 2.1? Update the panel')}</summary>
<p>${t('Stoppe das Panel und sichere Daten und Schlüssel getrennt. Ändere in deiner bisherigen Containerkonfiguration nur das Image. Behalte beide Speicherorte, Adresse und Port bei. Starte den Container mit der neuen Konfiguration und prüfe Zertifikat und Anmeldung. Falls die Ersteinrichtung erscheint, stoppe und prüfe die Speicherorte.','Stop the panel and back up data and keys separately. Change only the image in your existing container configuration. Keep both storage locations, address and port. Start with the new configuration and verify the certificate and login. If first setup appears, stop and check the mounts.')}</p>${code(image)}</details>`+
`<section class="budget"><small>${t('Nur das Panel · empfohlene Reserve','Panel only · suggested allocation')}</small>
<div class="specs"><div><b>1 vCPU</b>Linux · x86-64</div><div><b>256 MiB</b>RAM</div><div><b>1 GB</b>${t('freier Speicher','free disk space')}</div></div>
<p>${t('Spielserver brauchen zusätzlich RAM, CPU und Platz für Welten und Backups. Plane das dort ein, wo sie laufen. Läuft ein Spiel auf einem anderen Rechner, braucht es dort die Ressourcen.','Game servers need extra RAM, CPU and space for worlds and backups. Budget for those on the machine running the game, even if it’s a different computer.')}</p>
<details><summary>${t('Was verbraucht ein leeres Panel?','What does an empty panel use?')}</summary><p>${t('Spielhafen 2.0 ohne Spielserver: 8 und 23 MiB RAM in zwei Momentaufnahmen nach dem Start mit Docker Desktop. Das fertige Image belegt rund 28 MB. Die Reserve oben gilt für den Betrieb. Docker, Betriebssystem und der lokale Build benötigen zusätzlich Platz.','Spielhafen 2.0 without game servers: 8 and 23 MiB RAM in two snapshots after startup on Docker Desktop. The runtime image takes about 28 MB. The suggested allocation covers runtime. Docker, the OS and local builds need extra space.')}</p>${link('games',t('Bedarf je Spiel ansehen','View game requirements')+' →')}</details></section>
<div class="build-info"><a href="${repo}/archive/${release.source}.zip">${t('Quellcode herunterladen','Download source')} · ${release.version} ↓</a>
<details><summary>${t('Welche Systeme wurden geprüft?','Which systems were tested?')}</summary>
<p>${release.tested.windows} · ${release.architecture}</p>
<p>${t('Konto, Neustart und isolierter open.mp-Test mit vorbereiteten Dateien geprüft. Unraid-Formular, XML und CasaOS-Compose auf Docker Desktop getestet. Debian 12.15: Installer-Vorprüfung mit simulierter Docker-CLI.','Account, restart and isolated open.mp test with prepared files verified. Unraid form, XML and CasaOS Compose tested on Docker Desktop. Debian 12.15: installer checks with simulated Docker CLI.')}</p>
<p>${t('Native Prüfung ausstehend','Native tests pending')}: ${release.pending.join(', ')}.</p></details></div>
<section id="choose"><h2>${t('Wo soll das Panel laufen?','Where will your panel run?')}</h2>
<div class="systems">${Object.entries(systems).map(([id,[label,sub,d]])=>`<button data-os="${id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${label}<em>${sub}</em></span></button>`).join('')}</div></section>
<section id="guide" hidden></section>`;
const privateIP=ip=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)&&ip.split('.').length===4&&ip.split('.').every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&+n<256);
const socket='/var/run/docker.sock';
const root='/mnt/user/appdata/spielhafen-v2';
function unraid(){
  const params='--user=0:0 --cap-drop=ALL --cap-add=CHOWN --cap-add=FOWNER --cap-add=SETUID --cap-add=SETGID --read-only --security-opt=no-new-privileges:true';
  const fields=[
    ['Variable','Unraid','PANEL_UNRAID','1'],['Variable','HTTPS','PANEL_PORT','3443'],
    ['Path','Panel Data','/data',root+'/data','rw'],
    ['Path','Panel Keys','/keys',root+'/keys','rw'],['Path','Docker Socket',socket,socket,'rw']
  ];
  const base=[['Name','Spielhafen-v2'],['Repository',image],['Network Type','host'],['Privileged','OFF'],['WebUI','https://[IP]:3443/'],['Extra Parameters',params]];
  const xml=`<?xml version="1.0" encoding="UTF-8"?>
<Container version="2">
  <Name>Spielhafen-v2</Name><Repository>${image}</Repository><Network>host</Network>
  <Privileged>false</Privileged><Project>${repo}</Project>
  <Support>${repo}/issues</Support>
  <TemplateURL>https://raw.githubusercontent.com/unddasnoch/spielhafen/main/templates/Spielhafen.xml</TemplateURL>
  <Category>GameServers:</Category>
  <Overview>Self-hosted Spielhafen ${release.version} panel for a new installation. Open WebUI and read the private code in appdata/spielhafen-v2/data/setup-code.txt. Owners can install supported games from the catalog. Requires a private default IPv4 route and free port 3443.</Overview>
  <Requires>Linux amd64, host network and Docker socket access (full host control). Use dedicated empty directories. Do not mount 1.x data.</Requires>
  <WebUI>https://[IP]:3443/</WebUI><Icon>https://unddasnoch.github.io/spielhafen-site/mark.svg</Icon>
  <ExtraParams>${params}</ExtraParams>
${fields.map(([type,name,target,value,mode])=>`  <Config Name="${name}" Target="${target}" Default="${value}" Type="${type}" Mode="${mode||''}" Display="always" Required="true" Mask="false">${value}</Config>`).join('\n')}
</Container>\n`;
  return `<a class="btn" id="xml" download="my-Spielhafen-v2.xml" href="data:application/xml;charset=utf-8,${encodeURIComponent(xml)}">${t('XML-Vorlage laden','Download XML template')} ↓</a>
  <p>${t('In der Dateiverwaltung unter Flash hier ablegen:','In the file manager, save it on Flash under:')}</p>${code('/boot/config/plugins/dockerMan/templates-user/')}
  <p>Docker → Add Container → Template → User templates → Spielhafen-v2 → Apply</p>
  <details><summary>${t('Kein Upload möglich? Formular manuell ausfüllen','Can’t upload? Fill out the form manually')}</summary>
  <p>Docker → Add Container → Advanced View</p>${base.map(([k,v])=>`<b>${k}</b>${code(v)}`).join('')}
  <p>Add another Path, Port, Variable, Label or Device</p>${fields.map(([type,name,target,value,mode])=>`<b>${type} · ${name} · ${target} ${mode||''}</b>${code(value)}`).join('')}</details>`;
}
function compose(ip,port,casa,gid){
  const dir='/DATA/AppData/spielhafen-v2';
  return `name: spielhafen-v2
services:
  panel:
    image: ${image}
    restart: unless-stopped
    pull_policy: missing
    user: "1000:1000"
    group_add: ["${gid}"]
    read_only: true
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    ports: ["${ip}:${port}:3000"]
    environment:
      PANEL_PREVIEW: "1"
      PANEL_PUBLIC_HOST: "${ip}:${port}"
      PANEL_ORIGIN: "https://${ip}:${port}"${casa?`
      GAME_LAN_IP: "${ip}"`:''}
    volumes:
      - ${casa?dir+'/data':'data'}:/data
      - ${casa?dir+'/keys':'keys'}:/keys
      - ${socket}:${socket}
${casa?`x-casaos:
  main: panel
  title:
    en_us: Spielhafen
    de_de: Spielhafen
  icon: https://unddasnoch.github.io/spielhafen-site/mark.svg
  hostname: "${ip}"
  index: /
  scheme: https
  port_map: "${port}"`:`volumes:
  data:
  keys:`}`;
}
function guide(scroll){
  const area=$('#guide'),nas=['unraid','casaos'].includes(os),isXML=os==='unraid',vps=os==='vps';
  document.querySelectorAll('[data-os]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.os===os)));
  area.hidden=false;
  const prompt=isXML?'Docker → Add Container':nas?t('App Store → Eigene Installation → Import','App Store → Custom Install → Import'):os==='windows'?'Docker Desktop → PowerShell':os==='compose'?'Docker Compose':vps?'VPS · SSH':'Debian / Ubuntu';
  const win=os==='windows',dir=isXML?root:'/DATA/AppData/spielhafen-v2';
  if(isXML){
    area.innerHTML=`<div id="instruction">
      <h3 tabindex="-1">Unraid · Docker → Add Container · ${release.version}</h3>
      <p>${t('Für ein neues Panel im Heimnetz. Port 3443 muss frei sein. Keine Portfreigabe am Router einrichten.','For a new panel on your LAN. Port 3443 must be free. Do not forward it on your router.')}</p>
      <h4>1. ${t('Vorlage auf dem Unraid-Stick speichern','Save the template on the Unraid flash drive')}</h4>
      ${unraid()}
      <h4>2. ${t('Panel öffnen','Open the panel')}</h4>
      <p>Docker → Spielhafen-v2 → <b>WebUI</b></p>
      <p>${t('Unraid setzt die Adresse ein. Prüfe bei der Zertifikatswarnung den Fingerabdruck anhand von keys/panel.crt im Spielhafen-Ordner.','Unraid fills in the address. Verify the certificate fingerprint against keys/panel.crt in the Spielhafen folder.')}</p>
      <h4>3. ${t('Konto anlegen','Create account')}</h4>
      <p>${t('Öffne nach dem ersten WebUI-Aufruf diese Datei in der Unraid-Dateiverwaltung. Kopiere den privaten Code innerhalb von zehn Minuten ins Panel.','After opening WebUI, open this file in the Unraid file manager. Paste the private code into the panel within ten minutes.')}</p>
      ${code(root+'/data/setup-code.txt')}
      ${preview('setup',t('Einrichtung','Setup'))}
      <details><summary>${t('Berechtigungen und Starthilfe','Permissions and troubleshooting')}</summary>
      <p>${t('Das Panel hat über Docker Kontrolle über den Host. Es nutzt das Hostnetz, wählt die private IPv4 der Standardroute und startet nach der Ordnereinrichtung als UID 1000. Bei mehreren Netzwerken, VPN oder geänderter IP die Adresse prüfen. Bei Fehlern Docker → Logs öffnen. Daten und Schlüssel immer zusammen behalten.','The panel controls the host via Docker. It uses host networking, selects the default route’s private IPv4 and runs as UID 1000 after directory setup. Check the address with multiple networks, VPN or changed IP. See Docker → Logs for errors. Always keep data and keys together.')}</p></details></div>`;
    if(scroll){$('#instruction h3').focus({preventScroll:true});area.scrollIntoView({block:'start'})}
    return;
  }
  const build=`docker pull ${image}`;
  const dc='docker compose -p spielhafen-preview -f deploy/compose.v2.yml';
  const group=win?`$env:DOCKER_GID = docker run --rm --network none -v /var/run/docker.sock:/var/run/docker.sock:ro node:24-alpine stat -c %g /var/run/docker.sock
if ($env:DOCKER_GID -notmatch '^\\d+$') { throw 'Docker socket' }
$env:PANEL_IP = '127.0.0.1'
$env:PANEL_HTTPS_PORT = '3443'`:`export DOCKER_GID="$(stat -c %g /var/run/docker.sock)" PANEL_IP=127.0.0.1 PANEL_HTTPS_PORT=3443`;
  area.innerHTML=`<small>${systems[os][0]} · Spielhafen ${release.version} · ${t('Neuinstallation','New installation')}</small>
  <p class="safety">${t('Nur leere Datenordner verwenden. Der Docker-Zugriff gibt dem Panel Kontrolle über den Rechner. Panelport privat halten.','Use empty data directories only. Docker access gives the panel control over the host. Keep the panel port private.')}</p>
  <div class="steps"></div><div id="instruction"></div><div class="walk"><button id="back">← ${t('Zurück','Back')}</button><button class="btn" id="next">${t('Weiter','Next')} →</button></div>
  <details><summary>${t('Startprobleme, Neustart & Updates','Startup issues, restart & updates')}</summary>
    <p><b>CPU</b> · ${win?t('Docker Desktop auf Linux-Container umstellen.','Switch Docker Desktop to Linux containers.'):t('Linux auf x86-64 verwenden.','Use Linux on x86-64.')} ${t('ARM ist noch nicht freigegeben.','ARM is not verified yet.')}</p>
    <p><b>Docker</b> · ${nas?t('Gruppen-ID des Sockets und beide Ordner prüfen: Besitzer 1000, Rechte 0700.','Check socket group ID and both folders: owner 1000, permissions 0700.'):t('Prüfe die lokale Engine und die Socket-Gruppe. Bei fehlendem Volume stoppen und die ursprünglichen Daten- und Schlüsselvolumes gemeinsam wieder anbinden.','Check the local engine and socket group. If a volume is missing, stop and reconnect the original data and key volumes together.')}</p>
    <p><b>Port</b> · ${nas?t('Ist der Port belegt, in Schritt 1 einen freien Port wählen und die Vorlage erneut erzeugen.','If busy, choose a free port in step 1 and regenerate the template.'):t('Bei Konflikten vor dem ersten Start PANEL_HTTPS_PORT auf einen freien Port setzen. Auch die Browseradresse und ggf. den SSH-Tunnel anpassen.','If busy, set PANEL_HTTPS_PORT to a free port before starting. Adjust the browser address and any SSH tunnel.')}</p>
    <p><b>${t('Neustart','Restart')}</b> · ${isXML?'Docker → Spielhafen-v2 → Restart':nas?'CasaOS → Spielhafen-v2 → Restart':win?'Docker Desktop → Containers → spielhafen-preview → Restart':t('Im Projekt mit derselben Docker-GID und Portwahl:','In the project with the same Docker GID and port:')}</p>
    ${!nas&&!win?code(`${dc} restart`):''}
    <p><b>Update</b> · ${t('Vor dem Wechsel Panel und Spiele stoppen. Daten, Schlüssel und Welten getrennt sichern. Die Vorschau nur auf Kopien testen. Zur Rückkehr die Vorschau stoppen und die alte Version mit ihren ursprünglichen Volumes starten. Änderungen an Kopien vorher abgleichen.','Stop the panel and games before switching. Back up data, keys and worlds separately. Test the preview only on copies. To return, stop the preview and start the old version with its original volumes. Reconcile changes to copies first.')}</p>
  </details>`;
  const steps=[
    [prompt,nas?`<p>Docker · <code>${image}</code></p>
      <div class="nas-fields"><label>NAS IPv4<input id="ip" inputmode="decimal" placeholder="192.168.1.50"></label><label>HTTPS Port<input id="port" inputmode="numeric" maxlength="5" value="3443"></label></div>
      <label>${t('Docker-Gruppe (GID)','Docker group (GID)')}<input id="gid" inputmode="numeric" maxlength="10"></label>
      <p>${t('Übernimm die Gruppen-ID aus den Eigenschaften von /var/run/docker.sock. Lege in der Dateiverwaltung zwei private Ordner an (UID/GID 1000, Rechte 0700):','Use the group ID shown in the properties of /var/run/docker.sock. Create two private folders in the file manager (UID/GID 1000, permissions 0700):')}</p>${code(dir+'/data\n'+dir+'/keys')}<p id="validation" role="status"></p>`:
      `<p>${win?t('Starte Docker Desktop mit Linux-Containern. Öffne PowerShell.','Start Docker Desktop using Linux containers. Open PowerShell.'):vps?t('Per SSH mit Schlüssel anmelden. Hostschlüssel prüfen und Port 3443 geschlossen halten.','Connect using SSH keys. Verify the host key and keep port 3443 closed.'):t('Öffne das Terminal auf dem Linux-Rechner.','Open a terminal on your Linux machine.')}</p>
      <p>${t('Du brauchst Git, Docker und Compose. Lade die Konfiguration in einen neuen Ordner:','You need Git, Docker and Compose. Download the configuration to a new folder:')}</p>${code(`git clone --depth 1 --branch ${release.source} ${repo}.git spielhafen-v2`)}<p>${t('Nur nach erfolgreichem Download weiter. Im selben Fenster bleiben.','Continue only after a successful download. Stay in this window.')}</p>`],
    [t('Panel starten','Start the panel'),''],
    [t('Konto anlegen','Create your account'),'']
  ];
  let step=0,ip='127.0.0.1',port='3443',gid='';
  const draw=()=>{
    $('.steps').innerHTML=steps.map((s,i)=>`<span class="${i<=step?'done':''}">${i+1} · ${[t('Vorbereiten','Prepare'),t('Starten','Start'),t('Konto','Account')][i]}</span>`).join('');
    let body=steps[step][1];
    if(step===1){
      body=nas?`<p>${t('Als Docker Compose importieren. Prüfe vor dem Start die Ordner, Gruppe und Portbindung.','Import as Docker Compose. Verify folders, group and port binding before starting.')}</p>`+code(compose(ip,port,true,gid)):
      `<p>${t('Docker lädt das fertige Panel.','Docker downloads the prebuilt panel.')}</p>`+
      code(win?`Set-Location spielhafen-v2 -ErrorAction Stop\n${group}\n${build}\nif ($LASTEXITCODE) { throw 'Build' }\n${dc} up -d --pull never`:
      os==='compose'?`cd spielhafen-v2 &&\n${group} &&\n${build} &&\n${dc} up -d --pull never`:`cd spielhafen-v2 && sh deploy/install-v2.sh --check && sh deploy/install-v2.sh`);
      body+=`<p>${t('Erst weiter, wenn der Container läuft.','Continue once the container is running.')}</p>`;
    }
    if(step===2){
      body=(vps?`<p>${t('Auf deinem Rechner: Nutzer und Adresse ersetzen und Tunnel offen lassen.','On your computer: replace the username and address and leave the tunnel open.')}</p>${code('ssh -N -L 127.0.0.1:3443:127.0.0.1:3443 user@vps.example')}`:'')+
      `<p>${t('Vergleiche vor der Anmeldung den SHA-256-Fingerabdruck des Browserzertifikats mit dem lokalen Zertifikat. Bei Abweichung abbrechen.','Before signing in, compare the SHA-256 fingerprint of the browser certificate to the local certificate. Stop if they differ.')}</p>`+
      code(nas?dir+'/keys/panel.crt':win?`${dc} cp panel:/keys/panel.crt ./panel-preview.crt\nif ($LASTEXITCODE) { throw 'TLS' }\n$cert = [Security.Cryptography.X509Certificates.X509Certificate2]::new("$PWD/panel-preview.crt")\n[BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($cert.RawData))`:`${group}\n${dc} cp panel:/keys/panel.crt - | tar -xO | openssl x509 -noout -fingerprint -sha256`)+
      `<a class="btn" target="_blank" rel="noopener noreferrer" href="https://${ip}:${port}">${t('Panel öffnen','Open panel')} ↗</a><p>https://${ip}:${port}</p>
      <p>${t('Lies den privaten Code nach dem Öffnen der Einrichtung aus. Er gilt zehn Minuten. Erstelle dein Konto und folge der Systemprüfung.','Read the private code after opening setup. It lasts ten minutes. Create your account and follow the system check.')}</p>`+
      code(nas?dir+'/data/setup-code.txt':win?'Docker Desktop → Volumes → spielhafen-preview_data → setup-code.txt':`${dc} cp panel:/data/setup-code.txt - | tar -xO`)+`
      <details><summary>${t('Code abgelaufen oder Panel nicht erreichbar?','Expired code or panel unavailable?')}</summary><p>${t('Starte den noch nicht eingerichteten Container neu und lies die Datei erneut. Bei einem Startfehler prüfe Port, Docker-Rechte und beide Speicherpfade. Bestehende Daten nicht überschreiben.','Restart the unconfigured container and read the file again. If startup fails, check the port, Docker permissions and both storage paths. Preserve existing data.')}</p>${preview('setup',t('Einrichtung','Setup'))}</details>`;
    }
    $('#instruction').innerHTML=`<h3 tabindex="-1">${steps[step][0]}</h3>${body}`;
    $('#back').hidden=step===0;
    $('#next').hidden=step===2;
    $('#next').disabled=false;
    if(!step&&nas){
      $('#ip').value=ip==='127.0.0.1'?'':ip;
      $('#port').value=port;
      $('#gid').value=gid;
      const validate=()=>{
        ip=$('#ip').value.trim();port=$('#port').value;
        gid=$('#gid').value.trim();
        const validGroup=/^(0|[1-9]\d{0,9})$/.test(gid)&&+gid<4294967295;
        const valid=privateIP(ip)&&validGroup&&/^[1-9]\d{3,4}$/.test(port)&&+port>=1024&&+port<=65535;
        $('#next').disabled=!valid;
        $('#validation').textContent=valid?`https://${ip}:${port}`:!ip?'':!privateIP(ip)?t('Private IPv4-Adresse erforderlich.','Private IPv4 required.'):!validGroup?t('Docker-GID eingeben.','Enter Docker GID.'):'Port: 1024–65535';
      };
      $('#ip').oninput=$('#port').oninput=$('#gid').oninput=validate;validate();
    }
    if(scroll){$('#instruction h3').focus({preventScroll:true});area.scrollIntoView({block:'start'})}
  };
  $('#next').onclick=()=>{step++;draw()};
  $('#back').onclick=()=>{step--;draw()};
  if(['linux','vps','casaos'].includes(os)){
    const more=document.createElement('details');
    more.innerHTML=`<summary>${nas?t('Alternativ: CasaOS App Store','Alternative: CasaOS App Store'):t('Manuelle Installation','Manual installation')}</summary>`;
    while(area.firstChild)more.append(area.firstChild);
    const quick=document.createElement('section');
    const lan=nas;
    quick.innerHTML=`<h3 tabindex="-1">${systems[os][0]} · Spielhafen ${release.version}</h3>
      <h4>${t('Panel installieren','Install panel')}</h4>
      <p>${t('Im Terminal des Servers einfügen. Fehlende Pakete werden auf Debian und Ubuntu mit APT automatisch installiert, bei Bedarf auch Docker mit offizieller Paketquelle und Autostart. Das dauert einige Minuten. Docker gibt dem Panel Kontrolle über den Rechner.','Paste into the server terminal. Missing packages are installed automatically on Debian and Ubuntu with APT, including Docker with its official repository and autostart if needed. Allow several minutes. Docker gives the panel control of the host.')}</p>
      <p>${t('Das Terminal zeigt die aktuelle stabile Version. Wähle anschließend den Zugriff:','The terminal displays the current stable version. Then choose access:')}</p>
      <ol><li>${t('Heimnetz · CasaOS oder NAS im privaten Netzwerk','LAN · CasaOS or NAS on your private network')}</li><li>${t('Nur dieser Rechner · lokaler Browser','This computer only · local browser')}</li><li>${t('VPS · privater Zugang über SSH','VPS · private access over SSH')}</li></ol>
      ${code('curl -fsSL https://unddasnoch.github.io/spielhafen-site/install.sh | sh')}
      ${lan?`<details><summary>${t('CasaOS zeigt [object Object] unter Volumes?','CasaOS shows [object Object] under Volumes?')}</summary>
      <p>${t('Schließe die Einstellungen ohne Speichern. Bei einer laufenden CasaOS-Terminalinstallation von 2.1.3: Sichere Daten und Schlüssel getrennt. Erst nach Bestätigung mit j wird das Panel gestoppt und auf geprüfte Kopien unter /var/lib/spielhafen-casa umgestellt. Die ursprünglichen Volumes bleiben erhalten.','Close settings without saving. For a running 2.1.3 CasaOS terminal installation, back up data and keys separately. Only after confirmation with y will it stop the panel and switch to verified copies under /var/lib/spielhafen-casa. The original volumes are retained.')}</p>
      ${code('curl -fsSL https://unddasnoch.github.io/spielhafen-site/install.sh | sh -s -- --repair-casaos')}</details>`:''}
      <details><summary>${t('Verwalten und deinstallieren','Manage and uninstall')}</summary>
      ${lan?`<p>${t('Nach der Deinstallation in CasaOS denselben Installationsbefehl erneut ausführen. Im zweiten Menü wählst du 1 für das bisherige Konto, sofern die Zuordnung noch vorhanden ist, oder 2 für eine frische Einrichtung mit getrenntem Speicher. Bisherige Daten und Schlüssel bleiben erhalten.','After uninstalling in CasaOS, run the same installer again. In the second menu choose 1 to restore the previous account if registered, or 2 for a fresh setup with separate storage. Old data and keys are retained.')}</p>`:''}
      <p>${t('Neue Terminalinstallationen richten den Befehl spielhafen mit Python 3 und Administratorrechten ein. Mit spielhafen status prüfst du Version und Zustand. Weitere Befehle: start, stop, restart und update. Sichere Daten und Schlüssel vor Updates getrennt.','New terminal installations set up the spielhafen command using Python 3 and administrator privileges. Run spielhafen status to check the version and state. Other commands: start, stop, restart and update. Back up data and keys separately before updates.')}</p>
      <p>${t('spielhafen uninstall zeigt zuerst die Auswahl. 1 erhält Daten und Schlüssel für spielhafen restore. 2 löscht beides. 3 löscht zusätzlich verifizierte lokale Spielserver mit Welten. Vor Option 3 Spielserver und Panel stoppen. 0 bricht ab.','spielhafen uninstall opens a menu. 1 retains data and keys for spielhafen restore. 2 deletes both. 3 also deletes verified local game servers and worlds. Stop games and panel before option 3. 0 cancels.')}</p></details>
      ${lan?`<p>${t('Mit casaos-cli wird Spielhafen bei jeder Auswahl unter Apps registriert. Wähle 1 für direkten Zugriff im Heimnetz. Bei 2 und 3 öffnet die Kachel 127.0.0.1 und funktioniert nur auf dem Server selbst oder über deinen SSH-Tunnel.','With casaos-cli every choice registers Spielhafen under Apps. Choose 1 for direct LAN access. For 2 and 3 the tile opens 127.0.0.1 and works only on the server itself or via your SSH tunnel.')}</p>
      <details><summary>${t('Spielhafen steht bereits unter Legacy?','Already listed under Legacy?')}</summary><p>${t('Behalte den Container. Wähle Apps → + → Externen Link hinzufügen. Trage Spielhafen und deine bisherige Paneladresse ohne Einrichtungscode ein. Die Kachel öffnet das Panel. Der Container bleibt unter Legacy.','Keep the container. Choose Apps → + → Add external link. Enter Spielhafen and your existing panel URL without a setup code. The shortcut opens the panel. The container stays under Legacy.')}</p></details>`:''}
      ${lan?`<details><summary>${t('VPN aktiv oder mehrere LAN-Adressen?','VPN active or multiple LAN addresses?')}</summary>
      <p>${t('Verwende die IPv4-Adresse, mit der du CasaOS im Heimnetz öffnest. Reserviere sie im Router per DHCP. Ersetze die Beispiel-IP vor dem Start. Verwende weder die VPN-Adresse noch die Docker-IP.','Use the IPv4 address you use to open CasaOS on your LAN. Reserve it via DHCP on the router. Replace the example IP before running the command. Avoid VPN and Docker addresses.')}</p>
      ${code('curl -fsSL https://unddasnoch.github.io/spielhafen-site/install.sh | sh -s -- lan auto 192.168.1.50')}
      <p>${t('Beispiel: https://192.168.1.50:3443 → Container-Port 3000. Nutze HTTPS und neue Speicherorte für 2.x.','Example: https://192.168.1.50:3443 → container port 3000. Use HTTPS and new storage locations for 2.x.')}</p></details>`:''}
      <details><summary>${t('curl fehlt?','Missing curl?')}</summary><p>${t('Einmal ausführen, danach den Befehl oben wiederholen. Als root jeweils sudo weglassen.','Run once and retry the command above. As root, omit both sudo prefixes.')}</p>${code('sudo apt-get update && sudo apt-get install -y curl ca-certificates')}</details>
      <p>${t('Öffne die angezeigte Adresse, vergleiche den Zertifikat-Fingerabdruck und gib den privaten Setup-Code innerhalb von zehn Minuten ein.','Open the displayed address, compare the certificate fingerprint and enter the private setup code within ten minutes.')}</p>
      ${lan?'':`<${vps?'div':'details'}>${vps?'':`<summary>${t('Zugriff von einem anderen PC','Access from another computer')}</summary>`}<p>${t('Für Fernzugriff auf deinem PC einen SSH-Tunnel öffnen und offen lassen. USER@HOST durch deinen SSH-Zugang ersetzen.','For remote access open an SSH tunnel on your computer and leave it running. Replace USER@HOST with your SSH login.')}</p>${code('ssh -N -L 127.0.0.1:3443:127.0.0.1:3443 USER@HOST')}</${vps?'div':'details'}>`}`;
    area.append(quick,more);
    scroll=false;
    quick.querySelector('h3').focus({preventScroll:true});
    area.scrollIntoView({block:'start'});
  }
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
