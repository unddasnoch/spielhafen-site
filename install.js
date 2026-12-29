const $=selector=>document.querySelector(selector);
const views=[
  ["Meine Server",["Minecraft · Nordlicht","Online"],["Terraria · Küstenwald","Online"],["Valheim · Fjord","Gestoppt"]],
  ["Backups · Nordlicht",["Automatische Sicherung","Täglich um 04:00"],["Letztes Backup","Heute, 04:00"],["Prüfsumme","Geprüft"]],
  ["Team · Nordlicht",["Mika","Verwaltung"],["Alex","Konsole"],["Zwei-Faktor-Anmeldung","Aktiv"]]
];
function preview(button){
  document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",b===button));
  const [title,...rows]=views[button.dataset.view];
  $("#demo").innerHTML=`<div><h4>${title}</h4>${rows.map(([name,value])=>`<div class="row">${name}<span>${value}</span></div>`).join("")}</div>`;
}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>preview(b));
preview($("[data-view]"));

const platforms=[...document.querySelectorAll("[data-os]")];
const clone="git clone https://github.com/unddasnoch/spielhafen.git\ncd spielhafen";
const steps=$("#steps"), field=$("#ip"), hostField=$("#host-field"), unraidGuides=$("#unraid-guides"), routeBox=document.querySelector(".routes");
const routes=[...document.querySelectorAll("[data-route]")];
let os="debian",route="repo";
const defaultRoute=()=>os==="unraid"?"image":os==="casaos"?"compose":"repo";
const release=`https://github.com/unddasnoch/spielhafen/releases/download/v${nasVersion}`;
const loadImage=`curl -fL ${release}/spielhafen-linux-amd64.tar.gz -o /tmp/spielhafen.tar.gz &&\ndocker load -i /tmp/spielhafen.tar.gz && rm /tmp/spielhafen.tar.gz`;
const anchor=()=>`#install-${os}${route===defaultRoute()?"":"-"+route}`;
function runCommand(image,host){
  const root=os==="casaos"?"/DATA/AppData/spielhafen":os==="unraid"?"/mnt/user/appdata/spielhafen":"/opt/spielhafen";
  return [
    "docker run -d --name spielhafen-panel --restart unless-stopped",
    "--user 0:0 --cap-drop ALL --cap-add CHOWN --cap-add SETUID --cap-add SETGID --cap-add FOWNER",
    "--security-opt no-new-privileges:true -p 3000:3000",
    `-e PANEL_PUBLIC_HOST=${host} -e PANEL_PUBLIC_PORT=3000 -e PANEL_PUBLIC_BIND=0.0.0.0`,
    `-v ${root}/data:/data -v ${root}/keys:/keys`,
    "-v /var/run/docker.sock:/var/run/docker.sock",
    `${image} node nas.mjs`
  ].join(" \\\n  ")+" && \\\ndocker logs --follow spielhafen-panel";
}
const defaultHint=$("#hint").textContent;
function step(title,text){
  const h=document.createElement("h4"), p=document.createElement("p");
  h.textContent=title;p.textContent=text;steps.append(h,p);
}
function snippet(text,file){
  const block=document.createElement("div");
  block.className="code";
  block.innerHTML='<div class="tools"><button class="copy">Kopieren</button></div><pre tabindex="0"></pre>';
  const pre=block.querySelector("pre"),button=block.querySelector("button");
  pre.textContent=text;
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(text);
      button.textContent="Kopiert ✓";
    }catch{
      if(pre.parentElement.tagName==="DETAILS")pre.parentElement.open=true;
      const range=document.createRange();range.selectNodeContents(pre);
      getSelection().removeAllRanges();getSelection().addRange(range);
      button.textContent="Markiert · manuell kopieren";
    }
    setTimeout(()=>button.textContent="Kopieren",2400);
  };
  if(file){
    const link=document.createElement("a");
    link.download=file;link.textContent="YAML herunterladen";
    link.href="data:text/yaml;charset=utf-8,"+encodeURIComponent(text);
    button.before(link);
  }
  steps.append(block);
}
function importGuide(casa){
  const guide=document.createElement("div");
  guide.className="walkthrough";
  guide.innerHTML=casa?`
    <ol>
      <li>Öffne auf der CasaOS-Startseite den <strong>App Store</strong>.</li>
      <li>Klicke oben rechts auf <strong>Benutzerdefinierte Installation</strong> (Custom Install).</li>
      <li>Klicke im neuen Fenster oben rechts auf das Symbol <strong>Importieren</strong> (Import).</li>
      <li>Wähle <strong>Docker Compose</strong>. Füge den kopierten Text ein oder ziehe <code>compose.casaos.yml</code> ins Upload-Feld.</li>
      <li>Klicke auf <strong>Speichern</strong> (Submit). Prüfe Port <strong>3000</strong> und die Ordner unter <code>/DATA/AppData/spielhafen</code>. Klicke auf <strong>Installieren</strong>.</li>
    </ol>
    <small>Stand: Dezember 2026 · <a href="https://casaos.io/" target="_blank" rel="noopener noreferrer">CasaOS-FAQ ↗</a></small>`:`
    <ol>
      <li>Öffne in Unraid <strong>Apps</strong>. Falls Unraid zuerst <strong>Community Applications</strong> anbietet, installiere es.</li>
      <li>Suche nach <strong>Compose Manager Plus</strong> und klicke auf <strong>Install</strong>. Ist das Plugin schon da, gehe direkt weiter.</li>
      <li>Öffne <strong>Docker → Compose</strong>. Je nach Einstellung steht <strong>Compose</strong> direkt oben im Menü.</li>
      <li>Klicke auf <strong>Add Stack</strong>. Gib <code>spielhafen</code> als Namen ein und bestätige. Der Editor öffnet sich automatisch.</li>
      <li>Füge im Reiter <strong>Compose</strong> den kopierten Text ein. Speichere mit <kbd>Strg</kbd> + <kbd>S</kbd> und schließe den Editor.</li>
      <li>Klicke bei <strong>spielhafen</strong> auf <strong>Compose Up</strong>. Die Daten liegen unter <code>/mnt/user/appdata/spielhafen</code>.</li>
    </ol>
    <details><summary>Du siehst „Add New Stack“ und ein Zahnrad?</summary>
      <p>Du nutzt vermutlich den älteren Docker Compose Manager. Öffne <strong>Docker</strong> und scrolle nach unten zu <strong>Compose</strong>. Wähle <strong>Add New Stack</strong> und nenne ihn <code>spielhafen</code>. Bei einem vorhandenen Stack öffnest du direkt das Zahnrad → <strong>Edit Stack → Compose File</strong> (oder <strong>Edit Compose</strong>). Text einfügen, speichern und <strong>Compose Up</strong> anklicken.</p>
    </details>
    <small>Stand: Dezember 2026 · <a href="https://ca.unraid.net/apps/compose-manager-plus-0wft8je0ra0zhy" target="_blank" rel="noopener noreferrer">Unraid-Plugin ↗</a> · <a href="https://github.com/mstrhakr/compose_plugin#readme" target="_blank" rel="noopener noreferrer">Anleitung mit Bildern ↗</a></small>`;
  steps.append(guide);
}
function renderUnraid(){
  const releaseUrl=`${release}/spielhafen-linux-amd64.tar.gz`;
  unraidGuides.innerHTML=`
    <details open>
      <summary><strong>Empfohlen: Docker-Image laden</strong><small>Der einfachste Weg – einmal laden, dann im Unraid-Docker-Menü anlegen.</small></summary>
      <div class="unraid-card">
        <p>Du lädst das Image einmal lokal und trägst danach die Werte im normalen Unraid-Formular ein. Eine Netzwerkadresse musst du nicht eintragen.</p>
        <ol>
          <li>Öffne in Unraid oben rechts das <strong>Terminal</strong> (<code>&gt;_</code>) und kopiere diesen Befehl hinein:</li>
        </ol>
        <div class="code"><div class="tools"><button class="copy">Kopieren</button></div><pre tabindex="0">curl -fL ${releaseUrl} -o /tmp/spielhafen.tar.gz && docker load -i /tmp/spielhafen.tar.gz && rm /tmp/spielhafen.tar.gz</pre></div>
        <ol start="2">
          <li>Öffne <strong>Docker → Add Container</strong>. Wähle bei <strong>Template</strong> zuerst <strong>User Templates → Spielhafen</strong>. Falls die Vorlage noch nicht vorhanden ist, klicke einfach auf <strong>Add Container</strong> ohne Vorlage.</li>
          <li>Trage die folgenden Werte in das Formular ein. Nicht aufgeführte Standardfelder lässt du unverändert:
            <div class="unraid-fields">
              <div><b>Name</b><code>spielhafen</code></div>
              <div><b>Repository</b><code>spielhafen:latest</code></div>
              <div><b>Network Type</b><code>bridge</code></div>
              <div><b>WebUI / Port</b><code>3000 → 3000/TCP</code></div>
              <div><b>Path: /data</b><code>/mnt/user/appdata/spielhafen/data</code></div>
              <div><b>Path: /keys</b><code>/mnt/user/appdata/spielhafen/keys</code></div>
              <div><b>Path: /var/run/docker.sock</b><code>/var/run/docker.sock</code><small>Advanced · Read/Write</small></div>
              <div><b>Privileged</b><code>deaktiviert</code></div>
            </div>
          </li>
          <li>Öffne bei Bedarf <strong>Extra Parameters</strong> und trage ein: <code>--cap-drop=ALL --cap-add=CHOWN --cap-add=SETUID --cap-add=SETGID --cap-add=FOWNER --security-opt=no-new-privileges:true</code></li>
          <li>Klicke auf <strong>Apply</strong>. Unraid legt den Container an und startet ihn.</li>
          <li>Öffne beim Spielhafen-Container <strong>Logs</strong>. Der dort angezeigte Einrichtungscode führt dich durch die erste Einrichtung.</li>
        </ol>
        <p class="unraid-tip"><strong>Vorlage nachladen?</strong> Lade die <a href="https://raw.githubusercontent.com/unddasnoch/spielhafen/main/deploy/spielhafen.xml" target="_blank" rel="noopener noreferrer">Unraid-XML-Vorlage auf GitHub</a> herunter und speichere sie in <code>/boot/config/plugins/dockerMan/templates-user/</code>. Danach erscheint sie unter <strong>Docker → Add Container → User Templates</strong>.</p>
      </div>
    </details>
    <details>
      <summary><strong>Docker Compose</strong><small>Für Unraid mit Compose Manager Plus oder dem älteren Compose Manager.</small></summary>
      <div class="unraid-card">
        <p>Dieser Weg ist praktisch, wenn du deine Container bereits mit Compose verwaltest.</p>
        <ol>
          <li>Öffne <strong>Apps</strong>, installiere <strong>Compose Manager Plus</strong> und öffne danach <strong>Docker → Compose</strong>.</li>
          <li>Klicke auf <strong>Add Stack</strong>, nenne den Stack <code>spielhafen</code> und öffne <strong>Edit Stack</strong>.</li>
          <li>Füge die heruntergeladene Compose-Datei ein und speichere sie.</li>
          <li>Klicke beim Stack auf <strong>Compose Up</strong>. Öffne anschließend die Container-<strong>Logs</strong> für den Einrichtungscode.</li>
        </ol>
        <p class="unraid-tip"><strong>Älteres Menü?</strong> Öffne <strong>Docker → Compose</strong> → <strong>Add New Stack</strong>. Beim vorhandenen Stack: Zahnrad → <strong>Edit Stack</strong> → Compose-Datei bearbeiten → speichern → <strong>Compose Up</strong>.</p>
        <p class="unraid-links"><a href="https://raw.githubusercontent.com/unddasnoch/spielhafen/main/deploy/compose.unraid.yml" target="_blank" rel="noopener noreferrer">Compose-Datei auf GitHub öffnen ↗</a></p>
      </div>
    </details>
    <details>
      <summary><strong>Repository / selbst bauen</strong><small>Für Entwickler, die den Quellcode ändern oder selbst bauen möchten.</small></summary>
      <div class="unraid-card">
        <p>Dieser Weg ist nur nötig, wenn du bewusst aus dem öffentlichen Repository bauen möchtest.</p>
        <ol>
          <li>Öffne in Unraid das <strong>Terminal</strong> und lade das Repository herunter:</li>
        </ol>
        <div class="code"><div class="tools"><button class="copy">Kopieren</button></div><pre tabindex="0">git clone https://github.com/unddasnoch/spielhafen.git
cd spielhafen
docker build -t spielhafen:latest -f deploy/Dockerfile .</pre></div>
        <ol start="2">
          <li>Öffne danach <strong>Docker → Add Container</strong>, wähle eine User Template-Vorlage oder lege den Container wie im empfohlenen Weg an.</li>
          <li>Setze <strong>Repository</strong> auf <code>spielhafen:latest</code>, lasse <strong>Privileged</strong> deaktiviert und klicke auf <strong>Apply</strong>.</li>
          <li>Öffne die <strong>Logs</strong> und folge dem Einrichtungscode.</li>
        </ol>
      </div>
    </details>`;
  unraidGuides.querySelectorAll(".copy").forEach(button=>{
    const pre=button.closest(".code").querySelector("pre");
    button.onclick=async()=>{
      try{await navigator.clipboard.writeText(pre.textContent);button.textContent="Kopiert ✓";}
      catch{const range=document.createRange();range.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(range);button.textContent="Markiert · manuell kopieren";}
      setTimeout(()=>button.textContent="Kopieren",2400);
    };
  });
}
function render(){
  const platform=platforms.find(b=>b.dataset.os===os);
  platforms.forEach(b=>b.setAttribute("aria-pressed",b===platform));
  const nas=["casaos","unraid"].includes(os);
  const selected=routes.find(b=>b.dataset.route===route);
  routes.forEach(b=>b.setAttribute("aria-pressed",b===selected));
  if(os==="unraid"){
    routeBox.hidden=true;
    hostField.hidden=true;
    $(".guide").hidden=true;
    unraidGuides.hidden=false;
    $("#method").textContent="Unraid · Installation";
    renderUnraid();
    return;
  }
  routeBox.hidden=false;
  hostField.hidden=false;
  $(".guide").hidden=false;
  unraidGuides.hidden=true;
  $("#method").textContent=platform.textContent+" · "+selected.querySelector("strong").textContent;
  $("#direct").href=anchor();
  $("#requirement").innerHTML=route==="image"||route==="compose"&&nas?
    `Das <a href="${release}/spielhafen-linux-amd64.tar.gz">fertige Image v${nasVersion}</a> ist öffentlich. Der erste Befehl lädt es direkt auf den Server. Kein GitHub-Konto nötig.`:
    'Das <a href="https://github.com/unddasnoch/spielhafen">GitHub-Repository</a> ist öffentlich. '+(route==="repo"?"Das Tag <code>spielhafen:latest</code> wird lokal gebaut.":"Docker Engine und das Compose-Plugin müssen installiert sein.");
  const ip=field.value.trim(),parts=ip.split(".");
  const valid=parts.length===4&&parts.every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&+n<256)&&
    (parts[0]==="10"||ip.startsWith("192.168.")||parts[0]==="172"&&+parts[1]>=16&&+parts[1]<=31);
  field.setAttribute("aria-invalid",!valid);
  $("#hint").textContent=valid?defaultHint:"Gib eine private IPv4-Adresse ein, z. B. 192.168.1.50.";
  steps.replaceChildren();
  if(!valid)return;
  const host=ip+":3000";
  if(route==="image"){
    step("1. Image laden",os==="unraid"?"Öffne oben rechts in Unraid das Terminal (>_). Kopiere den Befehl hinein und drücke Enter. Warte auf „Loaded image: spielhafen:latest“.":"Öffne das Terminal auf dem Server und führe diesen Befehl aus.");
    snippet(loadImage);
    if(os==="unraid"){
      step("2. Unraid-Vorlage hinzufügen","Führe diesen zweiten Befehl im selben Terminal aus. Er speichert die Vorlage für eine Neuinstallation. Bestehende Vorlagen werden nicht überschrieben.");
      snippet(`tpl=/boot/config/plugins/dockerMan/templates-user/my-Spielhafen.xml\ntest ! -e "$tpl" && curl -fsSL ${release}/spielhafen.xml -o "$tpl"`);
      const guide=document.createElement("div");
      guide.className="walkthrough";
      guide.innerHTML=`<ol><li>Öffne <strong>Docker → Add Container</strong> und wähle oben unter <strong>Template</strong> die Vorlage <strong>Spielhafen</strong>.</li><li>Im Feld <strong>Repository</strong> steht <code>spielhafen:latest</code>. Das ist das lokale Image aus Schritt 1. Lass <strong>Privileged</strong> ausgeschaltet.</li><li>Trage bei <strong>NAS-IP mit Port</strong> den Wert <code>${host}</code> ein. Prüfe, dass Port 3000 frei ist, und klicke auf <strong>Apply</strong>.</li><li>Klicke auf das Spielhafen-Symbol und öffne <strong>Logs</strong>. Dort findest du deinen Einrichtungscode.</li></ol><details><summary>Unraid versucht einen Registry-Download?</summary><p>Ein öffentlicher Registry-Pull ist noch nicht verfügbar. Wenn kein Container angelegt wurde, starte das geladene Image alternativ im Terminal:</p></details>`;
      steps.append(guide);
      snippet(runCommand("spielhafen:latest",host));
      guide.querySelector("details").append(steps.lastElementChild);
    }else{
      step("2. Container starten","Führe diesen Befehl für eine Neuinstallation aus. Er startet das Panel und zeigt das Protokoll mit dem Einrichtungscode.");
      snippet(runCommand("spielhafen:latest",host));
    }
  }else if(route==="compose"&&nas){
    const casa=os==="casaos", file=`compose.${os}.yml`;
    step("1. Docker-Image laden","Öffne das Terminal auf dem NAS und führe diesen Befehl aus.");
    snippet(loadImage);
    const alternative=document.createElement("details");
    alternative.innerHTML="<summary>Kein Paket? Image aus dem Repository bauen</summary>";
    steps.append(alternative);
    snippet(`git clone --branch v${nasVersion} https://github.com/unddasnoch/spielhafen.git\ncd spielhafen\ndocker build --target registry -t spielhafen:${nasVersion} -f deploy/Dockerfile .`);
    alternative.append(steps.lastElementChild);
    step(`2. Wo füge ich die Datei in ${platform.textContent} ein?`,"Klicke hier auf „Kopieren“. Damit hast du den ganzen Inhalt der Compose-Datei in der Zwischenablage.");
    snippet(compose[os].replaceAll("192.168.1.50:3000",host),file);
    const yaml=steps.lastElementChild;
    const fold=document.createElement("details");
    fold.innerHTML="<summary>Inhalt der Compose-Datei anzeigen</summary>";
    fold.append(yaml.querySelector("pre"));
    yaml.append(fold);
    importGuide(casa);
    const fallback=document.createElement("details");
    fallback.innerHTML="<summary>Der Import funktioniert nicht?</summary><p>Wenn die Oberfläche das lokale Image herunterladen will, klicke oben auf „YAML herunterladen“. Lege die Datei auf dem NAS ab und führe im selben Ordner diesen Befehl aus. Dafür brauchst du Docker Compose.</p>";
    steps.append(fallback);
    snippet(`docker compose -f ${file} up -d --pull never`);
    fallback.append(steps.lastElementChild);
  }else{
    const manual=route==="compose";
    step("1. Projekt herunterladen",manual?"Du brauchst Git, Docker Engine mit Compose und Zugriff auf den Docker-Socket.":"Öffne ein Terminal auf dem Server und lade das Projekt mit Git herunter.");
    snippet((nas||manual?"":"sudo apt update\nsudo apt install -y git\n")+clone);
    if(manual){
      step("2. Panel bauen und starten","Diese Befehle gelten für eine Neuinstallation. Wenn bereits eine .env existiert, passe sie an, statt sie zu ersetzen.");
      snippet(`(set -C; printf 'DOCKER_GID=%s\\nPANEL_BIND=0.0.0.0\\nPANEL_PUBLIC_HOST=${host}\\n' "$(stat -c '%g' /var/run/docker.sock)" > .env) && docker compose up -d --build\ndocker compose logs panel`);
    }else{
      step("2. Aktuelles Image bauen und starten","Docker muss bereits laufen. Mit diesem Befehl baust du spielhafen:latest aus dem heruntergeladenen Stand. Das Tag aktualisiert sich nicht automatisch.");
      snippet(`docker build -t spielhafen:latest -f deploy/Dockerfile . && \\\n${runCommand("spielhafen:latest",host)}`);
      const alternative=document.createElement("details");
      alternative.open=!nas;
      alternative.innerHTML="<summary>Stattdessen mit dem Installationsskript starten</summary><p>Verwende diesen Befehl anstelle des manuellen Builds. Das Skript prüft die Voraussetzungen, bietet auf Debian und Ubuntu bei Bedarf Docker an und gibt einen Einrichtungslink aus. Auf Unraid erstellt es eine Vorlage ohne Compose-Plugin.</p>";
      steps.append(alternative);
      snippet(`bash install.sh --public-host ${host}`);
      alternative.append(steps.lastElementChild);
    }
  }
  step("3. Konto einrichten",`Öffne http://${host} im Heimnetz. Den Einrichtungscode findest du im Containerprotokoll oder in /data/SETUP-CODE.txt. ${route!=="compose"?"Bei „docker logs --follow“ beendet Strg+C nur die Logansicht. ":""}Lege dein erstes Administratorkonto an und folge dem Assistenten.`);
}
function restore(){
  const [,system,mode]=location.hash.split("-");
  os=platforms.find(b=>b.dataset.os===system)?.dataset.os||"debian";
  route=system==="compose"?"compose":routes.find(b=>b.dataset.route===mode)?.dataset.route||defaultRoute();
  render();
  if(location.hash.startsWith("#install-"))$("#install").scrollIntoView();
}
platforms.forEach(b=>b.onclick=()=>{
  const useDefault=route===defaultRoute();
  os=b.dataset.os;
  if(useDefault)route=defaultRoute();
  history.replaceState(null,"",anchor());
  render();
});
routes.forEach(b=>b.onclick=()=>{
  route=b.dataset.route;
  history.replaceState(null,"",anchor());
  render();
});
field.oninput=render;
window.addEventListener("hashchange",()=>{if(location.hash.startsWith("#install-"))restore()});
restore();
