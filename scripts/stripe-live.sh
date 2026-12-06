#!/bin/zsh
# Switch the live site to Stripe live mode: asks for the three keys (hidden),
# checks each is a live one, saves them to Netlify and redeploys.
# Run it yourself in Terminal:  zsh scripts/stripe-live.sh
set -e
export PATH=/Users/newuser/.local/node/bin:$PATH
cd "$(dirname "$0")/.."

SITE=90450d95-1f9f-4620-93a2-bb3968343d34   # joamorocco2 on Netlify

ask() { # name, allowed prefixes ("sk_live_|rk_live_")
	local v
	while true; do
		printf "Paste %s (starts with %s): " "$1" "${2//|/ or }"
		read -rs v; echo
		[[ "$v" == (${~2})* ]] && break
		echo "  That doesn't start with ${2//|/ or } — check you copied it in Live mode."
	done
	npx netlify env:set "$1" "$v" --context production --force >/dev/null
	echo "  saved $1"
}

ask STRIPE_SECRET_KEY 'sk_live_|rk_live_'
ask VITE_STRIPE_PUBLISHABLE_KEY pk_live_
ask STRIPE_WEBHOOK_SECRET whsec_

echo "Redeploying…"
npx netlify api createSiteBuild --data "{\"site_id\": \"$SITE\"}" >/dev/null
echo "Done. Wait about a minute for Netlify to show Published, then tell Claude \"check\"."
