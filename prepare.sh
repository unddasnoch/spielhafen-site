#!/bin/sh
prepare(){
  set -eu
  [ "$(uname -sm)" = 'Linux x86_64' ] || { echo 'Linux x86-64 required / erforderlich.'; exit 1; }
  command -v apt-get >/dev/null || { echo 'Debian / Ubuntu required / erforderlich.'; exit 1; }
  root=
  if [ "$(id -u)" != 0 ]; then root=sudo; fi
  packages=''
  fresh=no
  if command -v docker >/dev/null; then
    :
  elif [ -S /var/run/docker.sock ] || [ -d /var/lib/docker ] || [ -d /DATA/AppData ]; then
    echo 'Docker vorhanden? CLI prüfen / Check existing Docker installation.'
    exit 1
  else
    [ -d /run/systemd/system ] || { echo 'Docker auf dem Host installieren / Run on a systemd host.'; exit 1; }
    fresh=yes
    packages=docker.io
  fi
  if [ -n "$packages" ] && ! apt-cache show "${packages##* }" >/dev/null 2>&1; then
    . /etc/os-release
    case "$ID" in debian|ubuntu) ;; *) exit 1;; esac
    base=https://download.docker.com/linux/$ID
    list=/etc/apt/sources.list.d/spielhafen-docker.list
    key=/etc/apt/keyrings/spielhafen-docker.asc
    if ! apt-cache show docker-ce >/dev/null 2>&1; then
      [ ! -e "$list" ] && [ ! -e "$key" ] || { echo "Check $list"; exit 1; }
      tmp=$(mktemp -d)
      trap 'rm -rf "$tmp"' EXIT
      curl -fsSL "$base/gpg" -o "$tmp/key"
      $root install -D -m 0644 "$tmp/key" "$key"
      echo "deb [arch=amd64 signed-by=$key] $base $VERSION_CODENAME stable" >"$tmp/list"
      $root install -m 0644 "$tmp/list" "$list"
      $root apt-get update
    fi
    packages='docker-ce docker-ce-cli containerd.io'
  fi
  $root apt-get install -y --no-remove --no-upgrade openssl tar coreutils iproute2 mawk python3 $packages
  if [ "$fresh" = yes ]; then
    $root systemctl enable --now docker
  fi
  $root docker --host unix:///var/run/docker.sock info >/dev/null
  echo 'Bereit / Ready: Spielhafen'
}
prepare
