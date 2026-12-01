export const readOnlyFields = [
  'objectName', 'buyName', 'boltNamus', 'headName', 'cabnume', 
  'carName', 'numarCutie', 'partName', 'coloredPart', 'jName', 
  'bottleName', 'ButoiName', 'boberName', 'altName', 'DocName'
];

export const translations = {
  ru: {
    heroTitle: "Tudorofka Save Editor",
    heroSubtext: "Перетащите сюда файлы .json / .txt или всю папку с сохранением",
    selectFiles: "Выбрать файлы",
    selectFolder: "Выбрать папку",
    overlayTitle: "Отпустите файлы для загрузки",
    overlayDesc: "Вы сможете выбрать: добавить в текущую сессию или заменить ее",
    modalTitle: "Обнаружены новые файлы",
    modalDesc: "Как вы хотите открыть загружаемые файлы?",
    modalAppend: "Добавить к открытым",
    modalReplace: "Очистить прошлую сессию",
    modalCancel: "Отмена",
    addFiles: "+ Файлы",
    addFolder: "+ Папку",
    downloadActive: "Скачать этот файл",
    downloadAll: "Скачать все",
    closeAll: "Закрыть все",
    searchPlaceholder: "Поиск...",
    saveParams: "Параметры сохранения",
    selectElementPrompt: "Выберите элемент из списка слева",
    noFilesAlert: "Файлы .json или .txt не найдены!",
    themeDark: "🌙",
    themeLight: "☀️",
    themeSystemDark: "💻 (🌙)",
    themeSystemLight: "💻 (☀️)",
    elemUnit: "элем.",
    objUnit: "объект",
    valUnit: "значение"
  },
  en: {
    heroTitle: "Tudorofka Save Editor",
    heroSubtext: "Drag & drop .json / .txt files or an entire save folder here",
    selectFiles: "Select Files",
    selectFolder: "Select Folder",
    overlayTitle: "Drop files to upload",
    overlayDesc: "You can choose to append to current session or replace it",
    modalTitle: "New Files Detected",
    modalDesc: "How would you like to open the incoming files?",
    modalAppend: "Append to Open Files",
    modalReplace: "Replace Current Session",
    modalCancel: "Cancel",
    addFiles: "+ Files",
    addFolder: "+ Folder",
    downloadActive: "Download Active File",
    downloadAll: "Download All",
    closeAll: "Close All",
    searchPlaceholder: "Search...",
    saveParams: "Save Parameters",
    selectElementPrompt: "Select an item from the left sidebar",
    noFilesAlert: "No .json or .txt files found!",
    themeDark: "🌙",
    themeLight: "☀️",
    themeSystemDark: "💻 (🌙)",
    themeSystemLight: "💻 (☀️)",
    elemUnit: "items",
    objUnit: "object",
    valUnit: "value"
  }
};

export const state = {
  loadedFiles: [],
  activeFileIndex: 0,
  currentSection: '',
  selectedObjectIndex: null,
  overlayDragCounter: 0,
  pendingIncomingFiles: [],
  currentLang: 'ru'
};