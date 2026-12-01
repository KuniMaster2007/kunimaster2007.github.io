import { state } from './config.js';

export async function readEntryRecursive(entry, fileList) {
  if (entry.isFile) {
    await new Promise((resolve) => {
      entry.file((file) => {
        if (file.name.endsWith('.json') || file.name.endsWith('.txt')) {
          fileList.push(file);
        }
        resolve();
      });
    });
  } else if (entry.isDirectory) {
    const dirReader = entry.createReader();
    const entries = await new Promise((resolve) => dirReader.readEntries(resolve));
    for (const childEntry of entries) {
      await readEntryRecursive(childEntry, fileList);
    }
  }
}

export function downloadFileObj(fileObj) {
  const content = fileObj.type === 'json' ? JSON.stringify(fileObj.data, null, 4) : fileObj.rawText;
  const blob = new Blob([content], { type: fileObj.type === 'json' ? 'application/json' : 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileObj.name;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadActiveFile() {
  if (state.loadedFiles.length) {
    downloadFileObj(state.loadedFiles[state.activeFileIndex]);
  }
}

export async function downloadAllAsZip() {
  if (!state.loadedFiles.length) return;

  const zip = new JSZip();

  state.loadedFiles.forEach(fileObj => {
    const content = fileObj.type === 'json' 
      ? JSON.stringify(fileObj.data, null, 4) 
      : fileObj.rawText;

    zip.file(fileObj.name, content);
  });

  const blob = await zip.generateAsync({ type: 'blob' });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'save.zip';
  a.click();
  URL.revokeObjectURL(url);
}