#!/usr/bin/env bash
# Configure an already enabled Managed Better Auth branch. Requires an owner login.
set -euo pipefail

if [[ $# != 3 ]]; then
  echo 'Usage: bash backend/scripts/configure-auth.sh PROJECT_ID BRANCH_ID APP_ORIGIN' >&2
  exit 2
fi
project=$1
branch=$2
origin=$3
target=(--project-id "$project" --branch "$branch")
neon=(npx --yes neon@9.15.5)

if [[ $origin =~ ^https?://localhost(:[0-9]+)?$ ]]; then
  domain=(domain allow-localhost enable)
elif [[ $origin =~ ^https://[A-Za-z0-9.-]+(:[0-9]+)?$ ]]; then
  domain=(domain add "$origin")
else
  echo 'Supply an exact HTTPS origin, or http://localhost:PORT for development.' >&2
  exit 2
fi

"${neon[@]}" neon-auth config email-password update "${target[@]}" \
  --enabled --require-email-verification --email-verification-method otp \
  --no-send-verification-email-on-sign-up --no-auto-sign-in-after-verification \
  --revoke-sessions-on-password-reset
"${neon[@]}" api "/projects/$project/branches/$branch/auth/config" -X PATCH -f 'name=Goji Labs Replica'
"${neon[@]}" neon-auth "${domain[@]}" "${target[@]}"
