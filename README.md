# focus club desktop app

A small window for **jess's focus club** that stays on top of your other windows. It shows the timer, your current task, who's in the room, and a start button.

**Download and setup guide:** https://focus-club-sandy.vercel.app/download.html

## What it is

The app is a thin [Electron](https://www.electronjs.org/) window around the focus club website (`main.js` is the whole app, about 100 lines). It:

- loads only `https://focus-club-sandy.vercel.app`; any other link opens in your normal browser
- runs the page sandboxed, with no access to your files or Node.js
- blocks camera, microphone, location and other device permissions
- quits fully when you close it

Builds are not signed with an Apple or Microsoft developer certificate, so your computer shows a warning the first time. The download page explains how to open it.

## Building

```
npm install
sudo apt install nsis   # Windows installer, built on Linux
./build.sh
```
