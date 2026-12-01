import { state, translations } from './config.js';
import { initLanguage, toggleLanguage, initTheme, toggleTheme } from './themeAndLang.js';
import { readEntryRecursive, downloadActiveFile, downloadAllAsZip } from './helpers.js';
import { renderTabs, renderWorkspace } from './editor.js';

const welcomeScreen = document.getElementById('welcomeScreen');
const mainDropZone = document.getElementById('mainDropZone');
const dragOverlay = document.getElementById('dragOverlay');
const appContainer = document.getElementById('appContainer');
const uploadModal = document.getElementById('uploadModal');

const mainFileInput = document.getElementById('mainFileInput');
const mainFolderInput = document.getElementById('mainFolderInput');
const topFileInput = document.getElementById('topFileInput');
const topFolderInput = document.getElementById('topFolderInput');

document.addEventListener('DOMContentLoaded', () => {
  initLanguage(renderWorkspace);
  initTheme();

  ['themeToggleBtn', 'welcomeThemeBtn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', toggleTheme);
  });

  ['langToggleBtn', 'welcomeLangBtn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => toggleLanguage(renderWorkspace));
  });

  ['dragenter', 'dragover'].forEach(name => {
    mainDropZone.addEventListener(name, (e) => {
      e.preventDefault();
      mainDropZone.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach(name => {
    mainDropZone.addEventListener(name, (e) => {
      e.preventDefault();
      mainDropZone.classList.remove('drag-over');
    });
  });

  mainDropZone.addEventListener('drop', async (e) => {
    const fileEntries = [];
    if (e.dataTransfer.items) {
      for (let i = 0; i < e.dataTransfer.items.length; i++) {
        const item = e.dataTransfer.items[i].webkitGetAsEntry();
        if (item) await readEntryRecursive(item, fileEntries);
      }
      handleFileArrival(fileEntries);
    }
  });

  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(name => {
    window.addEventListener(name, (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
  });

  window.addEventListener('dragenter', (e) => {
    if (!appContainer.classList.contains('hidden')) {
      state.overlayDragCounter++;
      if (e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('Files')) {
        dragOverlay.classList.add('active');
      }
    }
  });

  window.addEventListener('dragleave', () => {
    if (!appContainer.classList.contains('hidden')) {
      state.overlayDragCounter--;
      if (state.overlayDragCounter <= 0) {
        state.overlayDragCounter = 0;
        dragOverlay.classList.remove('active');
      }
    }
  });

  window.addEventListener('drop', async (e) => {
    if (!appContainer.classList.contains('hidden')) {
      state.overlayDragCounter = 0;
      dragOverlay.classList.remove('active');
      
      const fileEntries = [];
      if (e.dataTransfer.items) {
        for (let i = 0; i < e.dataTransfer.items.length; i++) {
          const item = e.dataTransfer.items[i].webkitGetAsEntry();
          if (item) await readEntryRecursive(item, fileEntries);
        }
        handleFileArrival(fileEntries);
      }
    }
  });

  [mainFileInput, mainFolderInput].forEach(input => {
    input.addEventListener('change', (e) => handleFileArrival(Array.from(e.target.files)));
  });

  [topFileInput, topFolderInput].forEach(input => {
    input.addEventListener('change', (e) => processFileList(Array.from(e.target.files), false));
  });

  document.getElementById('downloadActiveBtn')?.addEventListener('click', downloadActiveFile);
  document.getElementById('downloadAllBtn')?.addEventListener('click', downloadAllAsZip);
  document.getElementById('closeAllBtn')?.addEventListener('click', closeAllFiles);

  document.getElementById('modalAppendBtn')?.addEventListener('click', () => {
    uploadModal.classList.add('hidden');
    processFileList(state.pendingIncomingFiles, false);
  });

  document.getElementById('modalReplaceBtn')?.addEventListener('click', () => {
    uploadModal.classList.add('hidden');
    processFileList(state.pendingIncomingFiles, true);
  });

  document.getElementById('modalCancelBtn')?.addEventListener('click', () => {
    uploadModal.classList.add('hidden');
    state.pendingIncomingFiles = [];
  });
});

function handleFileArrival(files) {
  const validFiles = files.filter(f => f.name.endsWith('.json') || f.name.endsWith('.txt'));
  if (!validFiles.length) return alert(translations[state.currentLang].noFilesAlert);

  if (state.loadedFiles.length > 0) {
    state.pendingIncomingFiles = validFiles;
    uploadModal.classList.remove('hidden');
  } else {
    processFileList(validFiles, false);
  }
}

async function processFileList(files, shouldReplace) {
  const validFiles = files.filter(f => f.name.endsWith('.json') || f.name.endsWith('.txt'));
  if (!validFiles.length) return;

  if (shouldReplace) {
    state.loadedFiles = [];
  }

  const startIndex = state.loadedFiles.length;

  for (const file of validFiles) {
    const text = await file.text();
    if (file.name.endsWith('.json')) {
      try {
        state.loadedFiles.push({ name: file.name, type: 'json', data: JSON.parse(text) });
      } catch (err) {
        console.error(`Ошибка парсинга ${file.name}`);
      }
    } else {
      state.loadedFiles.push({ name: file.name, type: 'text', rawText: text });
    }
  }

  if (state.loadedFiles.length) {
    state.activeFileIndex = startIndex < state.loadedFiles.length ? startIndex : 0;
    state.selectedObjectIndex = null;
    welcomeScreen.classList.add('hidden');
    appContainer.classList.remove('hidden');
    renderTabs(renderWorkspace, closeTab);
    renderWorkspace();
  }
}

function closeTab(index) {
  state.loadedFiles.splice(index, 1);
  if (state.loadedFiles.length === 0) {
    closeAllFiles();
  } else {
    if (state.activeFileIndex >= state.loadedFiles.length) {
      state.activeFileIndex = state.loadedFiles.length - 1;
    }
    state.selectedObjectIndex = null;
    renderTabs(renderWorkspace, closeTab);
    renderWorkspace();
  }
}

function closeAllFiles() {
  appContainer.classList.add('hidden');
  welcomeScreen.classList.remove('hidden');
  state.loadedFiles = [];
}