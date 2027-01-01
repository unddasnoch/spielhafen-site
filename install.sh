#!/bin/sh
install_spielhafen(){
set -eu
umask 077
fail(){ echo "$*" >&2; exit 1; }
[ -t 1 ] || fail 'Open an interactive terminal / Bitte im Terminal starten.'
[ "$(uname -sm)" = 'Linux x86_64' ] || fail 'Linux x86-64 required / erforderlich.'
if [ "${2:-}" = auto ]; then
  need=no
  for cmd in openssl tar sha256sum docker; do
    command -v "$cmd" >/dev/null || need=yes
  done
  if [ "${1:-}" = lan ]; then
    command -v ip >/dev/null && command -v awk >/dev/null || need=yes
  fi
  docker buildx version >/dev/null 2>&1 || need=yes
  if [ "$need" = yes ]; then
    command -v apt-get >/dev/null || fail 'Debian / Ubuntu mit APT erforderlich / required.'
    script=$(curl -qfsSL https://unddasnoch.github.io/spielhafen-site/prepare.sh) || fail 'Download prepare.sh'
    [ -n "$script" ] || fail 'prepare.sh missing'
    if [ "$(id -u)" = 0 ]; then apt-get update; else sudo apt-get update; fi
    sh -ec "$script" </dev/null
  fi
fi
[ -S /var/run/docker.sock ] || fail 'Install Docker Engine / Docker Engine installieren.'
for cmd in curl openssl tar sha256sum docker; do
  command -v "$cmd" >/dev/null || fail "Installieren / install: $cmd"
done
ip=127.0.0.1
case "${1:-local}" in
  local) ;;
  lan)
    ip=$(ip -4 route get 1.1.1.1 | awk '{for(i=1;i<NF;i++)if($i=="src"){print $(i+1);exit}}')
    case "$ip" in 10.*|192.168.*|172.1[6-9].*|172.2[0-9].*|172.3[01].*) ;;
      *) fail 'Keine private IPv4 / No private IPv4. Use local mode.';; esac ;;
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
rev=39465058209b6780d14dea3e4e17eb12683d1510
echo 'Spielhafen 2.0 · Download & Build (mehrere Minuten / several minutes)…'
curl -qfsS --retry 2 "https://codeload.github.com/unddasnoch/spielhafen/tar.gz/$rev" -o source.tgz
echo '1761924a8139eb65665d265215f87f18d81adbe7b0b61dedd9e956e24b963b99  source.tgz' | sha256sum -c - >/dev/null
tar xzf source.tgz
cd "spielhafen-$rev"
image=$(d build -q -f deploy/Dockerfile.v2 --target runtime .)
check
id=$(d run -d --name "$name" --restart unless-stopped --user 1000:1000 \
  --group-add "$(stat -c %g /var/run/docker.sock)" --read-only --cap-drop ALL \
  --security-opt no-new-privileges:true -p "$ip:3443:3000" \
  -e PANEL_PREVIEW=1 -e PANEL_ORIGIN="$url" \
  -v "${name}_data:/data" -v "${name}_keys:/keys" \
  --mount type=bind,src=/var/run/docker.sock,dst=/var/run/docker.sock "$image")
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
echo "Spielhafen 2.0 · $url"
openssl x509 -in "$tmp/cert" -noout -fingerprint -sha256
printf 'Setup-Code (10 min, privat / private): %s\n' "$code"
}
install_spielhafen "$@"
