#!/bin/sh
install_spielhafen(){
set -eu
umask 077
fail(){ echo "$*" >&2; exit 1; }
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
  for cmd in openssl tar docker; do
    command -v "$cmd" >/dev/null || need=yes
  done
  if [ "${1:-}" = lan ]; then
    command -v ip >/dev/null && command -v awk >/dev/null || need=yes
  fi
  if [ "$need" = yes ]; then
    command -v apt-get >/dev/null || fail 'Debian / Ubuntu mit APT erforderlich / required.'
    command -v sha256sum >/dev/null || fail 'sha256sum fehlt / missing'
    script=$(curl -qfsSL --proto '=https' https://unddasnoch.github.io/spielhafen-site/prepare.sh) || fail 'Download prepare.sh'
    expected=49d1dc21b160ed056ae842a9ee1e7a548f5b172bb6f88554fef5aa2f4114bb05
    actual=$(printf '%s\n' "$script" | sha256sum)
    [ "${actual%% *}" = "$expected" ] || fail 'prepare.sh: Prüfsumme falsch / checksum mismatch'
    if [ "$(id -u)" = 0 ]; then apt-get update; else sudo apt-get update; fi
    sh -ec "$script" </dev/null
  fi
fi
[ -S /var/run/docker.sock ] || fail 'Install Docker Engine / Docker Engine installieren.'
for cmd in curl openssl tar sha256sum docker; do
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
d(){ $priv docker --host unix:///var/run/docker.sock "$@"; }
d info >/dev/null || fail 'Docker starten / Start Docker.'
name=spielhafen-preview
url=https://$ip:3443
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
existing(){ fail 'Vorhandene Installation prüfen / Check existing installation. No reset.'; }
check(){
  volumes=$(d volume ls -q)
  containers=$(d ps -a --format '{{.Names}}')
  if printf '%s\n' "$volumes" | grep -Eq '^spielhafen-preview_(data|keys)$'; then existing; fi
  if printf '%s\n' "$containers" | grep -Fxq "$name"; then existing; fi
}
check
printf '%s · %s\n' "$mode" "$url"
d pull "$pinned"
[ "$(d image inspect --format '{{index .Config.Labels "org.opencontainers.image.version"}}' "$pinned")" = "$version" ] ||
  fail 'Falsche Image-Version / Image version mismatch'
check
lan_ip=
if [ "${1:-local}" = lan ]; then lan_ip=$ip; fi
id=$(d run -d --name "$name" --restart unless-stopped --user 1000:1000 \
  --group-add "$(stat -c %g /var/run/docker.sock)" --read-only --cap-drop ALL \
  --security-opt no-new-privileges:true -p "$ip:3443:3000" \
  -e PANEL_PREVIEW=1 -e PANEL_ORIGIN="$url" -e PANEL_PUBLIC_HOST="$ip:3443" -e GAME_LAN_IP="$lan_ip" \
  -v "${name}_data:/data" -v "${name}_keys:/keys" \
  --mount type=bind,src=/var/run/docker.sock,dst=/var/run/docker.sock "$pinned")
binding=$(d port "$id" 3000/tcp)
[ "$binding" = "$ip:3443" ] || fail 'Docker-Portbindung prüfen / Check Docker port binding (3443 → 3000/tcp)'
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
if [ "$mode" = vps ]; then
  echo 'Auf dem eigenen PC ausführen / Run on your PC (USER@HOST ersetzen / replace USER@HOST):'
  echo 'ssh -N -L 127.0.0.1:3443:127.0.0.1:3443 USER@HOST'
fi
openssl x509 -in "$tmp/cert" -noout -fingerprint -sha256
printf 'Setup-Code (10 min, privat / private): %s\n' "$code"
}
install_spielhafen "$@"
