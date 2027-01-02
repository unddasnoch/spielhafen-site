#!/bin/sh
install_spielhafen(){
set -eu
umask 077
fail(){ echo "$*" >&2; exit 1; }
inventory(){
  found=no
  busy=no
  volumes=$(d volume ls -q) || fail 'Docker-Volumes nicht lesbar / Cannot list volumes'
  containers=$(d ps -a --format '{{.Names}}') || fail 'Docker-Container nicht lesbar / Cannot list containers'
  for item in $volumes; do
    case "$item" in
      spielhafen-preview_data|spielhafen-v2_data|spielhafen-preview_keys|spielhafen-v2_keys)
        used=$(d ps -aq --filter "volume=$item") || fail 'Docker: Volume prüfen / Check volume'
        if [ -n "$used" ]; then busy=yes; state='zugeordnet / attached'; else state='ohne Container, Inhalt unbekannt / detached, contents unknown'; fi
        printf 'Docker-Volume: %s (%s)\n' "$item" "$state" >&2
        found=yes ;;
    esac
  done
  for item in $containers; do
    if printf '%s\n' "$item" | grep -Eiq '^spielhafen(-preview|-v2([-_]panel[-_]1)?)?$'; then
      printf 'Docker-Container: %s\n' "$item" >&2
      busy=yes
      found=yes
    fi
  done
  if command -v casaos-cli >/dev/null; then
    apps=$(casa_app list apps) || fail 'CasaOS App Management prüfen / Check CasaOS App Management'
    matches=$(printf '%s\n' "$apps" | awk 'tolower($1) ~ /^spielhafen(-v2|-preview)?$/ {print $1}')
    for item in $matches; do
      printf 'CasaOS-App: %s\n' "$item" >&2
      busy=yes
      found=yes
    done
  fi
  for item in /var/lib/casaos/apps/spielhafen-v2 /var/lib/spielhafen-casa /usr/local/bin/spielhafen /var/lib/spielhafen-cli/installation.json; do
    if [ -e "$item" ] || [ -L "$item" ]; then
      printf 'Pfad / Path: %s\n' "$item" >&2
      found=yes
    fi
  done
}
d(){ $priv docker --host unix:///var/run/docker.sock "$@"; }
casa_app(){ casaos-cli app-management "$@" </dev/null; }
casa_helper(){
  curl -qfsSL --proto '=https' --max-time 30 'https://raw.githubusercontent.com/unddasnoch/spielhafen/9cacb975b743572de4a6895a1592cba524346250/deploy/spielhafen.py' -o "$tmp/spielhafen" ||
    fail 'CasaOS: CLI download failed'
  printf '%s  %s\n' 'a47cc2ced6d00d83928d7ab5e9cfa376e0aba5513d7db47582407058143acfdc' "$tmp/spielhafen" | sha256sum -c - >/dev/null || fail 'CasaOS: CLI checksum mismatch'
}
if [ "${1:-}" = --repair-casaos ]; then
  command -v casaos-cli >/dev/null && [ -f /usr/local/bin/spielhafen ] || fail 'CasaOS: Spielhafen CLI required'
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  casa_helper
  admin=
  if [ "$(id -u)" != 0 ]; then admin=sudo; fi
  $admin /usr/bin/python3 -I "$tmp/spielhafen" repair-casa </dev/tty
  return 0
fi
if [ "${1:-}" = --check ]; then
  priv=
  unset DOCKER_CONTEXT DOCKER_TLS_VERIFY DOCKER_CERT_PATH
  d info >/dev/null 2>&1 || fail 'Docker-Rechte prüfen / Check Docker permissions'
  inventory
  if [ "$found" = no ]; then echo 'Keine Installationsreste erkannt / No conflicts detected'; fi
  echo 'Nur Prüfung. Nichts geändert. / Read-only check. No changes.'
  return 0
fi
[ -t 1 ] || fail 'Open an interactive terminal / Bitte im Terminal starten.'
[ "$(uname -sm)" = 'Linux x86_64' ] || fail 'Linux x86-64 required / erforderlich.'
release=$(curl -qfsSL --proto '=https' --max-time 30 https://github.com/unddasnoch/spielhafen/releases/latest/download/spielhafen-release.txt) ||
  fail 'Aktuelle Version nicht verfügbar / Cannot fetch stable version'
version=${release%% *}
digest=${release#* }
case "$release" in *'
'*) fail 'Ungültige Versionsdatei / Invalid release file';; esac
printf '%s\n' "$release" | grep -Eq '^2\.[0-9]+\.[0-9]+ sha256:[0-9a-f]{64}$' || fail 'Ungültige Versionsdatei / Invalid release file'
image=ghcr.io/unddasnoch/spielhafen:$version
pinned="${image%:*}@$digest"
printf '\nSpielhafen %s · Linux amd64 · Stable\n%s\n\n' "$version" "$image"
mode=${1:-choose}
ask(){
  printf '%s' "$1" >&2
  IFS= read -r answer </dev/tty || fail 'Abgebrochen / Cancelled'
}
if [ "$mode" = choose ]; then
  printf '%s\n' 'Wo möchtest du das Panel öffnen? / Choose access' \
    '  1  Heimnetz / LAN (CasaOS, NAS)' \
    '  2  Nur dieser Rechner / This computer only' \
    '  3  VPS / Rootserver (SSH)' \
    '  0  Abbrechen / Cancel'
  while :; do
    ask 'Auswahl / Choice [1-3]: '
    case "$answer" in
      1) mode=lan; break ;;
      2) mode=local; break ;;
      3) mode=vps; break ;;
      0) return 0 ;;
    esac
  done
  set -- "$mode" auto
fi
case "$mode" in local|lan|vps) ;; *) fail 'Use choose, local, lan or vps';; esac
if [ "${2:-}" = auto ]; then
  need=no
  for cmd in openssl tar docker python3; do
    command -v "$cmd" >/dev/null || need=yes
  done
  if [ "${1:-}" = lan ]; then
    command -v ip >/dev/null && command -v awk >/dev/null || need=yes
  fi
  if [ "$need" = yes ]; then
    command -v apt-get >/dev/null || fail 'Debian / Ubuntu mit APT erforderlich / required.'
    command -v sha256sum >/dev/null || fail 'sha256sum fehlt / missing'
    script=$(curl -qfsSL --proto '=https' https://unddasnoch.github.io/spielhafen-site/prepare.sh) || fail 'Download prepare.sh'
    expected=57c65bdbda0965d1a97fd0be2a29e46eb7151148866038eb14546354b5bb4282
    actual=$(printf '%s\n' "$script" | sha256sum)
    [ "${actual%% *}" = "$expected" ] || fail 'prepare.sh: Prüfsumme falsch / checksum mismatch'
    if [ "$(id -u)" = 0 ]; then apt-get update; else sudo apt-get update; fi
    sh -ec "$script" </dev/null
  fi
fi
[ -S /var/run/docker.sock ] || fail 'Install Docker Engine / Docker Engine installieren.'
for cmd in curl openssl tar sha256sum docker python3 install; do
  command -v "$cmd" >/dev/null || fail "Installieren / install: $cmd"
done
ip=127.0.0.1
case "$mode" in
  local|vps) ;;
  lan)
    # A VPN may own the default route. Only use addresses assigned to this host.
    addresses=$(ip -o -4 addr show up scope global) || fail 'IPv4-Adressen prüfen / Check IPv4 addresses'
    candidates=$(printf '%s\n' "$addresses" | awk -v requested="${3:-}" '
      $3=="inet" {
        dev=$2; sub(/@.*/, "", dev)
        if (dev ~ /^(lo$|tun|tap|wg|tailscale|zt|docker|br-|veth|virbr|vpn|ppp|ipsec|cni|flannel|podman)/) next
        if (!requested && dev !~ /^(eth|en|wl|bond|lan|br[0-9])/) next
        split($4,parts,"/"); a=parts[1]
        if (a !~ /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/) next
        if ((requested=="" || requested==a) && !seen[a]++) print a
      }')
    case "$candidates" in
      '') fail 'Keine passende LAN-IP. Prüfe die private Host-IP / Check the private host IP: lan auto LAN-IP' ;;
      *'
'*) printf '%s\n' "$candidates" | awk '{print "  " NR "  " $0}'
          while :; do
            ask 'LAN-Adresse / LAN address (0 = Cancel): '
            case "$answer" in 0) return 0 ;; ''|*[!0-9]*) continue ;; esac
            selected=$(printf '%s\n' "$candidates" | awk -v n="$answer" 'NR==n')
            if [ -n "$selected" ]; then candidates=$selected; break; fi
          done ;;
    esac
    ip=$candidates ;;
  *) fail 'Use local or lan';;
esac
unset DOCKER_CONTEXT DOCKER_TLS_VERIFY DOCKER_CERT_PATH BUILDX_BUILDER
export DOCKER_HOST=unix:///var/run/docker.sock
priv=
if ! docker info >/dev/null 2>&1; then
  command -v sudo >/dev/null || fail 'Docker-Rechte prüfen / Check Docker permissions.'
  priv=sudo
fi
d info >/dev/null || fail 'Docker starten / Start Docker.'
name=spielhafen-preview
casa=no
if command -v casaos-cli >/dev/null; then
    casa=yes
    echo 'CasaOS erkannt · Installation als App / Installing as a CasaOS app'
elif [ -d /etc/casaos ] || [ -d /var/lib/casaos/apps ]; then
    fail 'casaos-cli fehlt / missing. CasaOS → App Store → Custom Install → Import'
fi
admin=
if [ "$(id -u)" != 0 ]; then
  command -v sudo >/dev/null || fail 'sudo required for /usr/local/bin/spielhafen'
  admin=sudo
  sudo -v
fi
cli=/usr/local/bin/spielhafen
url=https://$ip:3443
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
existing(){ fail 'Spielhafen ist noch zugeordnet. Prüfen / Still attached. Check: spielhafen status. Nichts gelöscht / Nothing deleted.'; }
fresh=no
token=$(openssl rand -hex 16)
state_file=/var/lib/spielhafen-cli/installation.json
check(){
  inventory
  if [ "$busy" = yes ]; then existing; fi
  if [ "$found" != yes ] || [ "$fresh" = yes ]; then return 0; fi
  saved=no
  if $admin test -f "$state_file"; then saved=yes; fi
  if [ -L "$cli" ] || { [ -e "$cli" ] && [ "$saved" = no ]; }; then
    fail 'CLI ohne sichere Zuordnung. Bitte --check verwenden / Unverified CLI. Run --check.'
  fi
  printf '\n%s\n' 'Frühere Installation gefunden / Previous installation found'
  if [ "$saved" = yes ]; then
    echo '  1  Wiederherstellen mit bisherigem Konto und bisheriger Adresse / Restore previous account and address'
  fi
  if [ "$casa" = yes ]; then
    echo '  2  Frisch installieren: neues Konto, bisherige Daten und Schlüssel behalten / Fresh install, keep old data and keys separate'
  elif [ "$saved" = no ]; then
    fail 'Keine gespeicherte Zuordnung. Nichts gelöscht / No registration. Nothing deleted.'
  fi
  echo '  0  Abbrechen / Cancel'
  while :; do
    ask 'Auswahl / Choice: '
    case "$answer" in
      0) exit 0 ;;
      1) [ "$saved" = yes ] || continue
         casa_helper
         $admin /usr/bin/python3 -I "$tmp/spielhafen" _resume "$token"
         if [ ! -e "$cli" ]; then $admin install -D -m 0755 "$tmp/spielhafen" "$cli"; fi
         exit 0 ;;
      2) [ "$casa" = yes ] || continue
         fresh=yes
         return 0 ;;
    esac
  done
}
check
printf '%s · %s\n' "$mode" "$url"
d pull "$pinned"
[ "$(d image inspect --format '{{index .Config.Labels "org.opencontainers.image.version"}}' "$pinned")" = "$version" ] ||
  fail 'Falsche Image-Version / Image version mismatch'
check
lan_ip=
if [ "${1:-local}" = lan ]; then lan_ip=$ip; fi
gid=$(stat -c %g /var/run/docker.sock)
label=local.spielhafen.installation
base=$name
if [ "$casa" = yes ]; then base=spielhafen-v2; fi
create_stores(){
  for suffix in data keys; do
    store=${base}_$suffix
    d volume create --label "$label=$token" "$store" >/dev/null
    [ "$(d volume inspect -f '{{index .Labels "local.spielhafen.installation"}}' "$store")" = "$token" ] || existing
  done
}
if [ "$casa" = yes ]; then
  casa_helper
  storage=/var/lib/spielhafen-casa
  if [ "$fresh" = yes ]; then storage=$storage-$token; fi
  cat >docker-compose.yml <<EOF
name: spielhafen-v2
services:
  panel:
    image: "$pinned"
    container_name: "$name"
    labels:
      local.spielhafen.installation: "$token"
    restart: unless-stopped
    user: "1000:1000"
    group_add: ["$gid"]
    read_only: true
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    ports: ["$ip:3443:3000"]
    environment:
      PANEL_PREVIEW: "1"
      PANEL_ORIGIN: "$url"
      PANEL_PUBLIC_HOST: "$ip:3443"
      GAME_LAN_IP: "$lan_ip"
    volumes:
      - $storage/data:/data
      - $storage/keys:/keys
      - /var/run/docker.sock:/var/run/docker.sock
x-casaos:
  main: panel
  title:
    en_us: Spielhafen
    de_de: Spielhafen
  icon: https://unddasnoch.github.io/spielhafen-site/mark.svg
  scheme: https
  hostname: "$ip"
  port_map: "3443"
  index: /
EOF
  casa_app install -d -f "$tmp/docker-compose.yml" || fail 'CasaOS: Vorlage und Port prüfen / Check template and port'
  if [ "$fresh" = yes ]; then
    $admin /usr/bin/python3 -I "$tmp/spielhafen" _fresh "$token"
  else
    $admin /usr/bin/python3 -I "$tmp/spielhafen" _casa_paths "$token"
  fi
  casa_app install -f "$tmp/docker-compose.yml" || fail 'CasaOS: Installation prüfen / Check installation'
  # CasaOS installs asynchronously. Never launch a second container on failure.
  i=0
  until id=$(d ps --no-trunc -q --filter label=com.docker.compose.project=spielhafen-v2 --filter label=com.docker.compose.service=panel) &&
    [ "${#id}" = 64 ] && casa_app show local spielhafen-v2 --yaml >/dev/null 2>&1; do
    i=$((i+1))
    [ "$i" -lt 90 ] || fail 'CasaOS: App-Status prüfen / Check Spielhafen app status'
    sleep 1
  done
  expected_id=$(d image inspect -f '{{.Id}}' "$pinned")
  [ "$(d inspect -f '{{.Image}}' "$id")" = "$expected_id" ] || fail 'CasaOS: Image mismatch'
else
create_stores
id=$(d run -d --name "$name" --restart unless-stopped --user 1000:1000 \
  --label "$label=$token" \
  --group-add "$gid" --read-only --cap-drop ALL \
  --security-opt no-new-privileges:true -p "$ip:3443:3000" \
  -e PANEL_PREVIEW=1 -e PANEL_ORIGIN="$url" -e PANEL_PUBLIC_HOST="$ip:3443" -e GAME_LAN_IP="$lan_ip" \
  -v "${name}_data:/data" -v "${name}_keys:/keys" \
  --mount type=bind,src=/var/run/docker.sock,dst=/var/run/docker.sock "$pinned")
fi
binding=$(d port "$id" 3000/tcp)
[ "$binding" = "$ip:3443" ] || fail 'Docker-Portbindung prüfen / Check Docker port binding (3443 → 3000/tcp)'
if [ "$casa" = no ]; then
  : >docker-compose.yml
  d cp "$id:/app/spielhafen" "$tmp/spielhafen"
fi
$admin install -D -m 0755 "$tmp/spielhafen" "$cli"
$admin "$cli" _register "$token" "$pinned" "$ip" "$mode" "$casa" "$id" <docker-compose.yml
echo 'spielhafen status | start | stop | restart | update | uninstall | restore'
i=0
until d cp "$id:/keys/panel.crt" - 2>/dev/null | tar xOf - >"$tmp/cert" 2>/dev/null &&
  openssl x509 -in "$tmp/cert" -pubkey -noout >"$tmp/pub" &&
  curl -qkfsS --noproxy '*' --max-time 3 --pinnedpubkey "$tmp/pub" -H "Origin: $url" \
  -H 'Content-Type: application/json' -d '{"operation":"status"}' "$url/api/v2/setup" 2>/dev/null |
  grep -q '"step":0,'; do
  i=$((i+1))
  [ "$i" -lt 30 ] || fail "HTTPS-Start prüfen / Check startup: docker logs $name"
  sleep 1
done
code=$(d cp "$id:/data/setup-code.txt" - | tar xOf -)
[ "${#code}" = 64 ] || fail 'Setup-Code fehlt / missing'
echo "Spielhafen $version · $url"
if [ "$casa" = yes ]; then
  echo 'CasaOS → Apps → Spielhafen'
  if [ "$mode" != lan ]; then echo '127.0.0.1: nur lokal oder per SSH-Tunnel / local or SSH tunnel only'; fi
fi
if [ "$mode" = vps ]; then
  echo 'Auf dem eigenen PC ausführen / Run on your PC (USER@HOST ersetzen / replace USER@HOST):'
  echo 'ssh -N -L 127.0.0.1:3443:127.0.0.1:3443 USER@HOST'
fi
openssl x509 -in "$tmp/cert" -noout -fingerprint -sha256
printf 'Setup-Code (10 min, privat / private): %s\n' "$code"
}
install_spielhafen "$@"
