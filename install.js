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
const steps=$("#steps"), field=$("#ip");
let os="debian";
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
function render(){
  const platform=platforms.find(b=>b.dataset.os===os);
  platforms.forEach(b=>b.setAttribute("aria-pressed",b===platform));
  const nas=["casaos","unraid"].includes(os), manual=os==="compose";
  $("#method").textContent=platform.textContent+(nas?" · Compose-Import":manual?" · Manuell":" · Installationsskript");
  $("#direct").href="#install-"+os;
  const ip=field.value.trim(),parts=ip.split(".");
  const valid=parts.length===4&&parts.every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&+n<256)&&
    (parts[0]==="10"||ip.startsWith("192.168.")||parts[0]==="172"&&+parts[1]>=16&&+parts[1]<=31);
  field.setAttribute("aria-invalid",!valid);
  $("#hint").textContent=valid?defaultHint:"Gib eine private IPv4-Adresse ein, z. B. 192.168.1.50.";
  steps.replaceChildren();
  if(!valid)return;
  const host=ip+":3000";
  if(nas){
    const casa=os==="casaos", file=`compose.${os}.yml`;
    step("1. Docker-Image laden","Entpacke das NAS-Paket auf dem Server. Öffne das Terminal im entpackten Ordner und lade das Image einmalig.");
    snippet(`docker load -i spielhafen-panel-${nasVersion}.tar`);
    const alternative=document.createElement("details");
    alternative.innerHTML="<summary>Kein Paket? Image aus dem Repository bauen</summary>";
    steps.append(alternative);
    snippet(`${clone}\ndocker build -t spielhafen-panel:${nasVersion} -f deploy/Dockerfile .`);
    alternative.append(steps.lastElementChild);
    step("2. Compose-Datei importieren",casa?
      "Öffne in CasaOS die benutzerdefinierte Installation und wähle „Importieren“. Füge die YAML ein. Die Daten liegen unter /DATA/AppData/spielhafen.":
      "Lege im Unraid-Plugin Docker Compose Manager einen Stack namens spielhafen an. Füge die YAML ein und wähle „Compose Up“. Datenpfad: /mnt/user/appdata/spielhafen.");
    snippet(compose[os].replaceAll("192.168.1.50:3000",host),file);
    step("Alternative zum Import","Falls die Oberfläche das lokale Image herunterladen will, starte stattdessen im Ordner der angepassten YAML-Datei:");
    snippet(`docker compose -f ${file} up -d --pull never`);
    const script=document.createElement("details");
    script.innerHTML="<summary>Alternativ per Installationsskript</summary>";
    const note=document.createElement("p");
    note.textContent=casa?"Das Skript verwendet Docker Compose mit benannten Volumes. Wähle nur einen Installationsweg.":"Das Skript startet Docker direkt und erstellt eine Unraid-Vorlage. Dafür ist kein Compose-Plugin nötig. Wähle nur einen Installationsweg.";
    script.append(note);
    steps.append(script);
    snippet(`${clone}\nbash install.sh --public-host ${host}`);
    script.append(steps.lastElementChild);
  }else{
    step("1. Projekt herunterladen",manual?"Du brauchst Git, Docker Engine mit Compose und Zugriff auf den Docker-Socket.":"Öffne ein Terminal auf dem Server. Melde dich für Git mit deinem freigeschalteten GitHub-Konto an.");
    snippet((manual?"":"sudo apt update\nsudo apt install -y git\n")+clone);
    if(manual){
      step("2. Panel bauen und starten","Diese Befehle gelten für eine Neuinstallation. Wenn bereits eine .env existiert, passe sie an, statt sie zu ersetzen.");
      snippet(`(set -C; printf 'DOCKER_GID=%s\\nPANEL_BIND=0.0.0.0\\nPANEL_PUBLIC_HOST=${host}\\n' "$(stat -c '%g' /var/run/docker.sock)" > .env) && docker compose up -d --build\ndocker compose logs panel`);
    }else{
      step("2. Installation starten","Das Skript prüft den Rechner, bietet bei Bedarf die Docker-Installation an und startet Spielhafen. Bestätige die Rückfragen im Terminal.");
      snippet(`bash install.sh --public-host ${host}`);
    }
  }
  step("3. Konto einrichten",`Öffne http://${host} im Heimnetz. ${nas||manual?"Den Einrichtungscode findest du im Containerprotokoll oder in /data/SETUP-CODE.txt.":"Das Skript zeigt den Einrichtungslink mit Code an."} Lege dein erstes Administratorkonto an und folge dem Assistenten.`);
}
function restore(){
  os=platforms.find(b=>location.hash==="#install-"+b.dataset.os)?.dataset.os||"debian";
  render();
  if(location.hash.startsWith("#install-"))$("#install").scrollIntoView();
}
platforms.forEach(b=>b.onclick=()=>{
  os=b.dataset.os;
  history.replaceState(null,"","#install-"+os);
  render();
});
field.oninput=render;
window.addEventListener("hashchange",()=>{if(location.hash.startsWith("#install-"))restore()});
restore();
