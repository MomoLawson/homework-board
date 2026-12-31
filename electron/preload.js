'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('homeworkBridge', {
  isElectron: true,
  getState: (date) => ipcRenderer.invoke('hw:get-state', date),
  save: (payload) => ipcRenderer.invoke('hw:save', payload),
  uploadAudio: (name, data) => ipcRenderer.invoke('hw:upload-audio', name, data),
  audioUrl: (name) => 'hw-media://audio/' + encodeURIComponent(String(name || '')),
  openApp: (appId) => ipcRenderer.invoke('hw:open-app', appId),
  getAppIcon: (appId) => ipcRenderer.invoke('hw:app-icon', appId),
  openExternal: (url) => ipcRenderer.invoke('hw:open-external', url),
  shutdown: () => ipcRenderer.invoke('hw:shutdown'),
  openAppSettings: () => ipcRenderer.invoke('hw:open-app-settings'),
  onOpenBoardSettings: (callback) => {
    const listener = () => { try { callback(); } catch (e) { /* ignore */ } };
    ipcRenderer.on('hw:open-board-settings', listener);
    return () => ipcRenderer.removeListener('hw:open-board-settings', listener);
  },
  onAutoShutdown: (callback) => {
    const listener = (_event, options) => { try { callback(options || {}); } catch (e) { /* ignore */ } };
    ipcRenderer.on('hw:auto-shutdown', listener);
    return () => ipcRenderer.removeListener('hw:auto-shutdown', listener);
  },
  cancelAutoShutdown: () => ipcRenderer.send('hw:auto-shutdown-cancel'),
  cancelCountdown: () => ipcRenderer.send('hw:countdown-cancel')
});

function reportFullscreen() {
  ipcRenderer.send('hw:fullscreen', !!document.fullscreenElement);
}
window.addEventListener('DOMContentLoaded', reportFullscreen);
document.addEventListener('fullscreenchange', reportFullscreen);
