# 🐤 Save the Chick · Installation Guide

The same browser PWA can be installed on Windows, macOS, Android, and HarmonyOS. An internet connection is required for the first installation; after that, you can play offline.

> **Open the game first:** click [Start rescuing chickens →](index.html) (or open the game at its GitHub Pages URL). Once you’re on the game page, follow the steps below to install it.

## Windows · Edge / Chrome

With the game open, click “Install this site as an app” on the right side of the address bar (the screen-and-arrow icon), or select “Install JavaScript app / Install this site as an app” from the browser menu.

Once installed, it will appear in the Start menu and can be pinned to the taskbar. You can also double-click `play.cmd` in the archive to play offline.

## macOS · Chrome / Edge / Safari

Chrome / Edge: use the install icon on the right side of the address bar, or choose “Cast, save, and share → Install page as app” from the menu.

Safari (newer versions): choose “File → Add to Dock” from the menu. You can also simply double-click `index.html` to open it in your browser.

## Android · Chrome

Open the game in Chrome, tap the ⋮ menu in the top-right corner → “Install app” or “Add to Home screen” → confirm. A Save the Chick icon will appear on your home screen.

You’ll also find “Add to Home screen / Install app” in the menus of Chinese-made browsers. Chrome or Edge is recommended.

## HarmonyOS · Browser

Open the game in Huawei Browser and select “Add to Home screen” or “Install app” from the menu → confirm.

If your browser has no install option, add the webpage to your home screen. The installation method used by Chrome on Android also works on most HarmonyOS devices.

> This is a **PWA (installable web app)**, not a native program: there is no .exe, .dmg, .apk, or .hap; it requires no administrator privileges and collects no account data.
> The URL must use HTTPS (for example, GitHub Pages) or localhost on your device for the offline Service Worker to register.

Game data is saved in the current browser’s site storage. If you switch browsers, change the site’s domain, or clear site data, your saves won’t follow you.

---

# Platform Notes

## Save the Chick · Windows Browser PWA Edition (v15)

This is a fully local browser game, not an .exe installer.

### Play directly

1. Extract the entire archive into a folder.
2. Double-click `play.cmd`; it will open `index.html` in your default browser.
3. Your saves, recipes, and collectible chickens are all stored in this browser’s local site data.

### Install to the Start menu / taskbar (PWA)

1. Open the game’s HTTPS address in Edge or Chrome (the GitHub Pages URL after upload; see the repository README).
2. Click “Install this site as an app” on the right side of the address bar (the screen-and-arrow icon); or in the Edge menu, choose “Apps → Install this site as an app”; or in the Chrome menu, choose “Cast, save, and share → Install page as app”.
3. After that, launching it from the Start menu or desktop icon opens a standalone window you can pin to the taskbar.

Note: PWA installation requires https or localhost. You can play by opening `index.html` directly via file://, but the offline Service Worker cannot register. The first load requires an internet connection; once installed, the game opens offline. To update to a new version, reconnect to the internet and reopen it once.

## Save the Chick · macOS Browser PWA Edition (v15)

This is a fully local browser game, not a .dmg installer.

### Getting started

1. Extract the archive.
2. Double-click `启动-救救小鸡.command`: it starts a temporary local server on localhost and opens your browser.  
   (If the system blocks it the first time: right-click the `.command` file → Open → Open Anyway.)
3. Do not close the Terminal window that opens; closing it stops the local server.

If your computer doesn’t have python3, you can also double-click `index.html` to open it in Safari and play (PWA installation and offline caching won’t be available, but the game is playable).

### Install as an app / PWA

- Chrome / Edge: with the game open, click the install icon on the right side of the address bar; in the Chrome menu, choose “Cast, save, and share → Install page as app”; in the Edge menu, choose “Apps → Install this site as an app”.
- Safari (newer versions): choose “File → Add to Dock” from the menu.
- After uploading to GitHub Pages, you can also open the game directly at its HTTPS URL and install it by the methods above.

The first load requires an internet connection; once installed, the game opens offline. Saves are stored in the current browser under the current URL. If you switch browsers, change the domain, or clear site data, your saves won’t follow you.

## Save the Chick · Android Browser PWA Edition (v15)

This is a cross-platform browser PWA, not an .apk package.

### Recommended: install with Chrome

1. On your phone, open the game’s HTTPS address in Chrome (the GitHub Pages URL after upload; see the repository README).
2. In the top-right corner, open the ⋮ menu → “Install app” or “Add to Home screen” → confirm.
3. A “Save the Chick” icon appears on your home screen; tap it to open the game in its own window, where you can play offline.

### Other browsers

Edge / Firefox / Chinese-made browsers: open the same URL and look for “Install app” or “Add to Home screen” in the browser menu.

Note: the first load or installation requires an internet connection. After that, the Service Worker keeps the game and its music on your device, so the game can open offline. On a phone, opening `index.html` from a zip will not give you an offline installation (file:// is not a secure origin). Saves are stored in that browser’s site data; if you switch browsers, change the domain, or clear site data, your old saves won’t show up.

## Save the Chick · HarmonyOS Browser PWA Edition (v15)

This is a cross-platform browser PWA, not a native HarmonyOS .hap package.

### Installation

1. Open the game’s HTTPS address in Huawei Browser, or Chrome / Edge on your device (the GitHub Pages URL after upload; see the repository README).
2. In the browser menu, choose “Add to Home screen” or “Install app” → confirm.
3. Once the Save the Chick icon appears on your home screen, you can launch the game from it and open it offline.

If the browser menu has no install option, tap “Add to Home screen” first; the Chrome menu usually offers “Install app”.

Note: the first load requires an internet connection; after that, the Service Worker caches the game files on your device, so the game can open offline. This package is not an .hap, is not distributed through Huawei AppGallery, and cannot be installed by double-clicking. Saves are stored in the browser’s site data.
