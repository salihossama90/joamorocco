#!/bin/zsh
# Saves the Google app password for contact@joamorocco.com to Netlify
# (SMTP_PASS), so the site can send booking emails. The password is hidden
# as you paste it. Run it yourself in Terminal:  zsh scripts/email-password.sh
set -e
export PATH=/Users/newuser/.local/node/bin:$PATH
cd "$(dirname "$0")/.."

while true; do
	printf "Paste the 16-letter Google app password: "
	read -rs v; echo
	v="${v// /}"   # Google shows it in groups of four; spaces don't matter
	[[ ${#v} -eq 16 ]] && break
	echo "  That's ${#v} characters, not 16. Copy it again from Google."
done
npx netlify env:set SMTP_PASS "$v" --context production --force >/dev/null
echo "Saved. Now tell Claude \"done\"."
