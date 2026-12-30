const systems={debian:'Debian',ubuntu:'Ubuntu',casaos:'CasaOS',unraid:'Unraid',compose:'Docker Compose',windows:'Windows'};
const clone=`git clone --branch v1.24.0 ${repo}.git`;
const initial=location.hash.replace(/^#install-?/,'').split('-')[0];
let os=Object.hasOwn(systems,initial)?initial:'debian';
main.className='wrap narrow';
main.innerHTML=intro('Spielhafen / Installation',t('Los geht’s.','Let’s get started.'),t('Wähle das System, auf dem die Spielserver laufen sollen. Du brauchst einen x86-64-Rechner. Plane mindestens 8 GiB RAM und 50 GB freien Speicher ein.','Choose the machine that will run your game servers. Use an x86-64 system. Plan for at least 8 GiB RAM and 50 GB free storage.'))+
`<div class="filters">${Object.entries(systems).map(([id,name])=>`<button data-os="${id}">${name}</button>`).join('')}</div>
<div class="notice">${t('Nur für neue Installationen. Das Panel erhält über Docker weitreichenden Zugriff auf deinen Rechner. Verwende es nur lokal oder im geschützten Heimnetz. Gib Port 3000 nie im Router frei.','For new installations only. Docker gives the panel extensive access to your computer. Use it locally or on a trusted LAN. Never forward port 3000 on your router.')}</div>
<div id="guide"></div><p>${link('faq',t('Fragen zu Backups oder Einrichtungscodes?','Questions about backups or setup codes?'))} · <a href="${repo}/tree/v1.24.0">${t('Dokumentation','Documentation')} ↗</a></p>`;
const step=(n,title,body)=>`<section class="step"><small>${t('Schritt','Step')} ${n} / 4</small><h3>${title}</h3>${body}</section>`;
function code(text){
  return `<pre>${text.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre><button class="copy">${t('Kopieren','Copy')}</button>`;
}
function renderGuide(){
  document.querySelectorAll('[data-os]').forEach(b=>b.setAttribute('aria-pressed',os===b.dataset.os));
  const win=os==='windows',nas=['unraid','casaos'].includes(os),compose=os==='compose'||win;
  const consoleName=win?'PowerShell':os==='unraid'?'Unraid → Terminal':os==='casaos'?'SSH / Terminal':'Terminal';
  const check=nas?'docker info':compose?'docker compose version\ndocker info\ngit --version':'sudo apt update && sudo apt install -y git\ngit --version';
  const ready=win?t('Installiere Git für Windows und Docker Desktop. Starte Docker Desktop mit Linux-Containern. Öffne PowerShell in einem neuen Arbeitsordner.','Install Git for Windows and Docker Desktop. Start Docker Desktop with Linux containers. Open PowerShell in a new working directory.'):
    nas?t('Aktiviere Docker in den Systemeinstellungen. Öffne das Terminal mit Docker-Rechten. Halte die private IPv4-Adresse deines NAS bereit.','Enable Docker in system settings. Open a terminal with Docker privileges. Find your NAS private IPv4 address.'):
    compose?t('Verwende Linux mit Git, Docker Engine und Compose v2. Dein Benutzer muss Docker ausführen dürfen.','Use Linux with Git, Docker Engine and Compose v2. Your user needs Docker access.'):
    t('Öffne ein Terminal direkt auf dem Rechner oder per SSH. Installiere Git mit einem Konto mit sudo-Rechten. Das Skript kann Docker bei Bedarf nach Rückfrage installieren.','Open a terminal on the machine or via SSH. Install Git with a sudo account. The installer can install Docker if needed after confirmation.');
  const cmd=win?`${clone}
if ($LASTEXITCODE -ne 0) { throw "Git clone failed" }
cd spielhafen
$gidSocket = docker run --rm -v /var/run/docker.sock:/var/run/docker.sock alpine:3.22 stat -c %g /var/run/docker.sock
if ($gidSocket -notmatch '^[0-9]+$') { throw "Docker socket unavailable" }
$env:DOCKER_GID = $gidSocket
"DOCKER_GID=$gidSocket" | Out-File .env -Encoding ascii -NoClobber -ErrorAction Stop
docker compose up -d --build`:
    compose?`${clone} &&
cd spielhafen &&
printf 'DOCKER_GID=%s\\n' "$(stat -c %g /var/run/docker.sock)" > .env &&
docker compose up -d --build`:
    `${clone} &&
cd spielhafen &&
bash install.sh`;
  const secret=nas?'docker exec spielhafen-panel cat /data/SETUP-CODE.txt':'docker compose exec panel cat /data/SETUP-CODE.txt';
  $('#guide').innerHTML=step(1,consoleName,`<p>${ready}</p>${win||compose?'<p><a href="https://docs.docker.com/get-started/get-docker/">Docker ↗</a> · <a href="https://git-scm.com/downloads">Git ↗</a></p>':''}${code(check)}<p>${t('Weiter, wenn die Versionsangaben ohne Fehler erscheinen.','Continue when version information appears without errors.')}</p>`)+
    step(2,t('Panel installieren','Install the panel'),nas?
    `<p>${t('Gib deine NAS-Adresse ohne Port ein. Sie bleibt im Browser. Der Befehl lädt das aktuelle Docker-Image und speichert Daten und Schlüssel getrennt.','Enter your NAS address without a port. It stays in your browser. The command pulls the latest Docker image and stores data and keys separately.')}</p><label>NAS IPv4<input id="ip" placeholder="192.168.1.50" inputmode="decimal" autocomplete="off"></label><div id="command"></div>`:
    `<p>${compose?t('Führe den Block im selben Terminal aus. Warte, bis Docker den Panel-Container gestartet hat.','Run this block in the same terminal. Wait until Docker starts the panel container.'):t('Das Skript prüft den Rechner, baut das Panel und zeigt dir den Einrichtungslink. Es öffnet Port 3000 auf allen Netzwerkschnittstellen. Nutze dafür nur einen Rechner im geschützten Heimnetz.','The script checks your system, builds the panel and prints the setup link. It publishes port 3000 on all interfaces. Only use a machine on a protected LAN.')}</p>${code(cmd)}`)+
    step(3,t('Einrichtungslink öffnen','Open the setup link'),`<p>${compose?t('Öffne auf diesem Rechner','On this computer open')+' <a href="http://127.0.0.1:3000">http://127.0.0.1:3000</a>.':nas?`<span id="naslink">${t('Trage zuerst deine NAS-Adresse ein.','Enter your NAS address first.')}</span>`:t('Öffne den passenden Einrichtungslink aus dem Terminal.','Open the appropriate setup link printed in the terminal.')}</p>${compose||nas?`<p>${t('Lies den Code im selben Terminal aus und trage ihn im Browser ein.','Read the code in the same terminal and enter it in your browser.')}</p>${code(secret)}`:''}<p>${t('Der Code gilt 15 Minuten. Halte Code und Link geheim.','The code is valid for 15 minutes. Keep both code and link secret.')}</p>`)+
    step(4,t('Deinen ersten Server anlegen','Create your first server'),`<p>${t('Lege dein Administratorkonto an. Wähle für den Einstieg „Standard“, prüfe die vorgeschlagenen Einstellungen und schließe die Systemprüfung ab. Öffne dann den Katalog und wähle dein Spiel.','Create your administrator account. Start with Standard, review the suggested settings and finish the system check. Then open the catalog and choose your game.')}</p>${preview('setup',t('Ersteinrichtung','First setup'))}`);
  if(nas){
    const root=os==='unraid'?'/mnt/user/appdata/spielhafen':'/DATA/AppData/spielhafen';
    $('#ip').oninput=e=>{
      const ip=e.target.value.trim(),parts=ip.split('.');
      const valid=parts.length===4&&parts.every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&+n<256)&&
        (parts[0]==='10'||ip.startsWith('192.168.')||parts[0]==='172'&&+parts[1]>=16&&+parts[1]<=31);
      $('#naslink').textContent=valid?`http://${ip}:3000`:t('Private IPv4-Adresse erforderlich.','Private IPv4 address required.');
      $('#command').innerHTML=valid?code(`docker run -d --pull always --name spielhafen-panel --restart unless-stopped \\
  --user 0:0 --cap-drop ALL --cap-add CHOWN --cap-add SETUID --cap-add SETGID --cap-add FOWNER \\
  --security-opt no-new-privileges:true -p ${ip}:3000:3000 \\
  -e PANEL_PUBLIC_HOST=${ip}:3000 -e PANEL_PUBLIC_PORT=3000 -e PANEL_PUBLIC_BIND=${ip} \\
  -v ${root}/data:/data -v ${root}/keys:/keys \\
  -v /var/run/docker.sock:/var/run/docker.sock \\
  ghcr.io/unddasnoch/spielhafen:latest node nas.mjs`):`<p>${$('#naslink').textContent}</p>`;
    };
  }
}
main.onclick=async e=>{
  const b=e.target;
  if(b.dataset.os){os=b.dataset.os;history.replaceState(null,'','#install-'+os);renderGuide()}
  if(b.matches('.copy')){
    const pre=b.previousElementSibling;
    try{await navigator.clipboard.writeText(pre.textContent);b.textContent=t('Kopiert ✓','Copied ✓')}
    catch{getSelection().selectAllChildren(pre);b.textContent=t('Markiert · manuell kopieren','Selected · copy manually')}
    setTimeout(()=>b.textContent=t('Kopieren','Copy'),2000);
  }
};
renderGuide();
