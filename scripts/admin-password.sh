#!/bin/zsh
# Sets the password for joamorocco.com/admin (the review manager): asks for
# it hidden, twice, saves it to Netlify and redeploys.
# Run it yourself in Terminal:  zsh scripts/admin-password.sh
set -e
export PATH=/Users/newuser/.local/node/bin:$PATH
cd "$(dirname "$0")/.."

SITE=90450d95-1f9f-4620-93a2-bb3968343d34   # joamorocco2 on Netlify

while true; do
	printf "Choose an admin password (at least 12 characters): "
	read -rs p1; echo
	if (( ${#p1} < 12 )); then echo "  Too short — use at least 12 characters."; continue; fi
	printf "Type it again: "
	read -rs p2; echo
	[[ "$p1" == "$p2" ]] && break
	echo "  Those didn't match — try again."
done

npx netlify env:set ADMIN_PASSWORD "$p1" --context production --force >/dev/null
echo "  saved ADMIN_PASSWORD"
echo "Redeploying…"
npx netlify api createSiteBuild --data "{\"site_id\": \"$SITE\"}" >/dev/null
echo "Done. Save the password in your password manager, then tell Claude \"done\"."
