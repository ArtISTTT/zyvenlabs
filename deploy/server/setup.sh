#!/usr/bin/env bash
# Provisions the web server for zyvenlabs.com. Idempotent: safe to run again after changing the
# Caddyfile or the scripts next to it. Run as root, from the directory this file is in:
#
#   rsync -az deploy/server/ zyvenlabs:/root/zyvenlabs-server/ && ssh zyvenlabs 'bash /root/zyvenlabs-server/setup.sh'
#
# It installs Caddy (from Caddy's own apt repository: Ubuntu's package is too old for the
# {file.*} placeholder the Caddyfile uses), a firewall, fail2ban, a `deploy` user that owns the
# site directory and has no sudo, and the release scripts. It does not touch sshd's settings.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE=/var/www/zyvenlabs

echo "== packages"
apt-get update -qq
apt-get install -y -qq curl ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https ufw fail2ban rsync unattended-upgrades >/dev/null

if [[ ! -f /usr/share/keyrings/caddy-stable-archive-keyring.gpg ]]; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' >/etc/apt/sources.list.d/caddy-stable.list
  chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -qq
fi
apt-get install -y -qq caddy >/dev/null
caddy version

echo "== firewall: ssh, http, https"
ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
ufw allow OpenSSH >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw --force enable >/dev/null
ufw status | sed -n 1,12p

echo "== fail2ban and automatic security updates"
systemctl enable --now fail2ban >/dev/null 2>&1
systemctl enable --now unattended-upgrades >/dev/null 2>&1 || true

echo "== deploy user and site directory"
if ! id deploy >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash deploy
  passwd --lock deploy >/dev/null
fi
install -d -o deploy -g deploy -m 700 /home/deploy/.ssh
# Keys allowed to deploy: every *.pub next to this script (your own key, the CI key).
if compgen -G "$HERE/authorized_keys.d/*.pub" >/dev/null; then
  cat "$HERE"/authorized_keys.d/*.pub >/home/deploy/.ssh/authorized_keys
  chown deploy:deploy /home/deploy/.ssh/authorized_keys
  chmod 600 /home/deploy/.ssh/authorized_keys
  echo "deploy keys: $(wc -l </home/deploy/.ssh/authorized_keys)"
fi
install -d -o deploy -g deploy -m 755 "$BASE" "$BASE/releases"

echo "== release scripts"
install -o root -g root -m 755 "$HERE/zyven-activate" /usr/local/bin/zyven-activate
install -o root -g root -m 755 "$HERE/zyven-rollback" /usr/local/bin/zyven-rollback

echo "== caddy configuration"
ranges="$( (curl -fsS https://www.cloudflare.com/ips-v4; echo; curl -fsS https://www.cloudflare.com/ips-v6) | tr '\n' ' ' | tr -s ' ')"
if [[ -z "${ranges// /}" ]]; then
  echo "could not fetch Cloudflare's address ranges" >&2
  exit 1
fi
sed "s#__CLOUDFLARE_RANGES__#${ranges% }#" "$HERE/Caddyfile" >/etc/caddy/Caddyfile.next
caddy fmt --overwrite /etc/caddy/Caddyfile.next >/dev/null
install -d -o caddy -g caddy -m 755 /var/log/caddy
caddy validate --config /etc/caddy/Caddyfile.next --adapter caddyfile >/dev/null 2>&1
# Validation runs as root and creates the access log as root; Caddy itself runs as `caddy`.
chown -R caddy:caddy /var/log/caddy
mv /etc/caddy/Caddyfile.next /etc/caddy/Caddyfile
systemctl enable caddy >/dev/null 2>&1
systemctl reload caddy 2>/dev/null || systemctl restart caddy
sleep 1
systemctl is-active caddy

echo "== done"
