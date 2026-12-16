#!/bin/bash
# Builds the focus club desktop app: Windows installer + Mac zips (Apple Silicon and Intel). Run from Linux.
# Needs: npm install, and apt packages nsis. Windows icon is set with resedit-cli (no wine needed).
set -e
cd "$(dirname "$0")"
rm -rf dist
npx electron-builder --mac zip --arm64 --publish never || true
npx electron-builder --mac zip --x64 --publish never || true
npx electron-builder --win dir --x64 --publish never || true
test -f dist/focus-club-mac-arm64.zip && test -f dist/focus-club-mac-x64.zip && test -f "dist/win-unpacked/focus club.exe"
npx --yes resedit-cli --ignore-signed --in "dist/win-unpacked/focus club.exe" --out /tmp/fc-icon.exe --icon 1,build/icon.ico \
  --product-name "focus club" --file-description "focus club" --product-version 1.0.0.0 --file-version 1.0.0.0 --company-name "jess's focus club"
mv /tmp/fc-icon.exe "dist/win-unpacked/focus club.exe"
(cd build && makensis -V2 installer.nsi)
mv dist/focus-club-mac-arm64.zip dist/focus-club-mac-apple-silicon.zip
mv dist/focus-club-mac-x64.zip dist/focus-club-mac-intel.zip
ls -la dist/*.zip dist/*.exe
