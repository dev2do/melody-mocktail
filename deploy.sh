#!/bin/bash
set -euo pipefail

APP_NAME="melodyfe"
BASE_DIR="/root/melodymocktail_fe"
RELEASES_DIR="$BASE_DIR/releases"
SHARED_DIR="$BASE_DIR/shared"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
NEW_RELEASE="$RELEASES_DIR/$TIMESTAMP"

echo "🚀 Starting safe deployment: $TIMESTAMP"

# === Load NVM & Node.js ===
export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  # Load nvm
  source "$NVM_DIR/nvm.sh"
  # Use the correct Node version
  nvm use 20 >/dev/null
else
  echo "❌ NVM not found at $NVM_DIR"
  exit 1
fi

# 1. Create new release folder
mkdir -p "$NEW_RELEASE" "$SHARED_DIR"

# 2. Copy code from Jenkins workspace
cp -R /root/jenkins/workspace/melody_fe@2/* "$NEW_RELEASE/"

cd "$NEW_RELEASE"

# 3. Install dependencies (first time) or reuse shared node_modules
if [ ! -d "$SHARED_DIR/node_modules" ]; then
  echo "📦 Installing node_modules for the first time..."
  rm -rf node_modules package-lock.json .next
  npm install
  mv node_modules "$SHARED_DIR/node_modules"
fi
ln -sfn "$SHARED_DIR/node_modules" "$NEW_RELEASE/node_modules"

# 4. Build project
npm run build

# 5. Link shared files (like .env)
if [ -f "$SHARED_DIR/.env" ]; then
  ln -sfn "$SHARED_DIR/.env" "$NEW_RELEASE/.env"
fi

# 6. Update symlink
ln -sfn "$NEW_RELEASE" "$BASE_DIR/current"

# 7. Reload PM2
if pm2 pid "$APP_NAME" >/dev/null 2>&1; then
  pm2 reload "$SHARED_DIR/ecosystem.config.js" --update-env
else
  pm2 start "$SHARED_DIR/ecosystem.config.js"
fi

# 8. Cleanup: keep last 3 releases
cd "$RELEASES_DIR"
ls -1t | tail -n +4 | xargs -r rm -rf

echo "✅ Deployment completed successfully!"
