#!/usr/bin/env bash
# Daily check of the live site: DNS, TLS certificate and HTTP response.
# Prints a GitHub Actions annotation per problem and exits 1 if there is any.
#
# Usage: scripts/check-site.sh [host...]
#   MIN_DAYS  fewest days the certificate may have left (default 20)
set -uo pipefail

MIN_DAYS="${MIN_DAYS:-20}"
if [ $# -eq 0 ]; then set -- viniciusramos.com www.viniciusramos.com; fi

problem() {
  echo "::error title=$1::$2"
  problems=$((problems + 1))
}

check() {
  local host="$1" problems=0 ips other cert end days out
  echo "== $host"

  # GitHub can only renew the certificate while the names point straight at
  # GitHub Pages. With the Cloudflare proxy on, renewal fails without a warning.
  ips="$(dig +short +time=3 +tries=2 A "$host" @1.1.1.1 | grep -E '^[0-9.]+$')"
  if [ -z "$ips" ]; then
    problem "DNS" "$host has no A record"
  else
    echo "A: $(echo $ips)"
    other="$(echo "$ips" | grep -vE '^185\.199\.(108|109|110|111)\.153$')"
    [ -n "$other" ] && problem "DNS" "$host points outside GitHub Pages: $(echo $other)"
  fi

  # Read the certificate even when it is expired or for another name.
  cert="$(timeout 10 openssl s_client -connect "$host:443" -servername "$host" </dev/null 2>/dev/null | openssl x509 2>/dev/null)"
  if [ -z "$cert" ]; then
    problem "Certificate" "$host served no certificate"
  else
    end="$(echo "$cert" | openssl x509 -noout -enddate | cut -d= -f2)"
    days=$((($(date -d "$end" +%s) - $(date +%s)) / 86400))
    echo "Certificate ends: $end ($days days)"
    if [ "$days" -lt "$MIN_DAYS" ]; then
      problem "Certificate" "$host certificate ends on $end ($days days left)"
    fi
    if ! echo "$cert" | openssl x509 -noout -checkhost "$host" | grep -q 'does match'; then
      problem "Certificate" "$host certificate is for another name"
    fi
  fi

  # Follows redirects and verifies TLS, as a browser does.
  if out="$(curl -sSL --retry 2 --retry-all-errors --retry-delay 5 -m 10 -o /dev/null -w '%{http_code} %{url_effective}' "https://$host/" 2>&1)"; then
    echo "HTTP: $out"
    [ "${out%% *}" = "200" ] || problem "Site" "https://$host/ answered $out"
  else
    problem "Site" "https://$host/ did not open: $(echo "$out" | grep "^curl:" | tail -n 1)"
  fi
  [ "$problems" -eq 0 ]
}

# All hosts at once, each into its own file so the output stays readable.
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
pids=()
for host in "$@"; do
  check "$host" >"$tmp/$host" 2>&1 &
  pids+=("$!")
done
failed=0
for pid in "${pids[@]}"; do wait "$pid" || failed=1; done
for host in "$@"; do cat "$tmp/$host"; done
exit "$failed"
