#!/usr/bin/env bash
set -o errexit

npm install

# Cache Chrome across deploys so it doesn't re-download every build
STORAGE_DIR=/opt/render/project/.cache/puppeteer
if [[ ! -d $STORAGE_DIR ]]; then
  echo "...Downloading Puppeteer Chrome..."
  npx puppeteer browsers install chrome
else
  echo "...Using cached Puppeteer Chrome..."
fi