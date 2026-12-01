import { state, translations, readOnlyFields } from './config.js';
import { getItemLabel, isBooleanValue, createSelectControl, createInputField } from './ui.js';

export function renderTabs(onTabChange, onTabClose) {
  const fileTabs = document.getElementById('fileTabs');
  fileTabs.innerHTML = '';

  state.loadedFiles.forEach((file, index) => {
    const btn = document.createElement('div');
    btn.className = `tab-btn ${index === state.activeFileIndex ? 'active' : ''}`;
    
    const titleSpan = document.createElement('span');
    titleSpan.textContent = file.name;
    titleSpan.addEventListener('click', () => {
      state.activeFileIndex = index;
      state.selectedObjectIndex = null;
      renderTabs(onTabChange, onTabClose);
      renderWorkspace();
    });

    const closeSpan = document.createElement('span');
    closeSpan.className = 'tab-close';
    closeSpan.innerHTML = '&times;';
    closeSpan.addEventListener('click', (e) => {
      e.stopPropagation();
      onTabClose(index);
    });

    btn.appendChild(titleSpan);
    btn.appendChild(closeSpan);
    fileTabs.appendChild(btn);
  });
}

export function renderWorkspace() {
  const mainWorkspace = document.getElementById('mainWorkspace');
  mainWorkspace.innerHTML = '';
  if (!state.loadedFiles.length) return;

  const activeFile = state.loadedFiles[state.activeFileIndex];

  if (activeFile.type === 'text') {
    const textarea = document.createElement('textarea');
    textarea.className = 'text-editor';
    textarea.value = activeFile.rawText;
    textarea.addEventListener('input', (e) => activeFile.rawText = e.target.value);
    mainWorkspace.appendChild(textarea);
  } else {
    renderJsonEditor(activeFile.data);
  }
}

export function renderJsonEditor(jsonData) {
  const mainWorkspace = document.getElementById('mainWorkspace');
  const layout = document.createElement('div');
  layout.className = 'editor-layout';

  const detailsPanel = document.createElement('div');
  detailsPanel.className = 'details-panel';

  const isArrayRoot = Array.isArray(jsonData);
  const isPlainObject = !isArrayRoot && Object.values(jsonData).every(val => typeof val !== 'object' || val === null);

  if (isPlainObject) {
    detailsPanel.innerHTML = `<h3>${translations[state.currentLang].saveParams}</h3>`;
    renderObjectFields(jsonData, detailsPanel);
    layout.appendChild(detailsPanel);
    mainWorkspace.appendChild(layout);
    return;
  }

  const sidebar = document.createElement('div');
  sidebar.className = 'sidebar';

  const keys = isArrayRoot ? [] : Object.keys(jsonData);
  
  if (!isArrayRoot && keys.length > 0) {
    const select = document.createElement('select');
    select.className = 'section-select';
    keys.forEach(k => {
      const isArr = Array.isArray(jsonData[k]);
      const countLabel = isArr 
        ? `${jsonData[k].length} ${translations[state.currentLang].elemUnit}` 
        : typeof jsonData[k] === 'object' 
        ? translations[state.currentLang].objUnit 
        : translations[state.currentLang].valUnit;
        
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = `${k} (${countLabel})`;
      select.appendChild(opt);
    });
    
    state.currentSection = state.currentSection && keys.includes(state.currentSection) ? state.currentSection : keys[0];
    select.value = state.currentSection;
    select.addEventListener('change', (e) => {
      state.currentSection = e.target.value;
      state.selectedObjectIndex = null;
      renderWorkspace();
    });
    sidebar.appendChild(select);
  }

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = translations[state.currentLang].searchPlaceholder;
  searchInput.className = 'search-input';
  sidebar.appendChild(searchInput);

  const ul = document.createElement('ul');
  ul.className = 'object-list';
  sidebar.appendChild(ul);

  detailsPanel.innerHTML = `<div style="color: var(--subtext-color);">${translations[state.currentLang].selectElementPrompt}</div>`;

  layout.appendChild(sidebar);
  layout.appendChild(detailsPanel);
  mainWorkspace.appendChild(layout);

  function updateList() {
    ul.innerHTML = '';
    const targetData = isArrayRoot ? jsonData : jsonData[state.currentSection];
    const filter = searchInput.value.toLowerCase();

    if (typeof targetData === 'object' && targetData !== null && !Array.isArray(targetData)) {
      detailsPanel.innerHTML = `<h3>${state.currentSection}</h3>`;
      renderObjectFields(targetData, detailsPanel);
      return;
    }

    if (!Array.isArray(targetData)) {
      detailsPanel.innerHTML = `<h3>${state.currentSection}</h3>`;
      const row = document.createElement('div');
      row.className = 'prop-row';
      row.innerHTML = `<label>${state.currentSection}</label>`;
      
      if (isBooleanValue(targetData)) {
        const selectCtrl = createSelectControl(targetData, (newVal) => {
          jsonData[state.currentSection] = newVal;
        });
        row.appendChild(selectCtrl);
      } else {
        const input = createInputField(targetData, (newVal) => {
          jsonData[state.currentSection] = newVal;
        });
        row.appendChild(input);
      }

      detailsPanel.appendChild(row);
      return;
    }

    targetData.forEach((item, idx) => {
      const itemName = getItemLabel(item, idx);
      if (filter && !itemName.toLowerCase().includes(filter)) return;

      const li = document.createElement('li');
      li.textContent = itemName;
      if (idx === state.selectedObjectIndex) li.classList.add('active');

      li.addEventListener('click', () => {
        state.selectedObjectIndex = idx;
        updateList();
        detailsPanel.innerHTML = `<h3>${itemName}</h3>`;
        renderObjectFields(item, detailsPanel);
      });
      ul.appendChild(li);
    });
  }

  searchInput.addEventListener('input', updateList);
  updateList();
}

export function renderObjectFields(obj, container) {
  if (typeof obj !== 'object' || obj === null) return;

  Object.keys(obj).forEach(key => {
    const value = obj[key];

    if (typeof value === 'object' && value !== null) {
      const groupHeader = document.createElement('h4');
      groupHeader.textContent = key;
      groupHeader.style.margin = '15px 0 5px 0';
      groupHeader.style.color = 'var(--primary-color)';
      container.appendChild(groupHeader);
      renderObjectFields(value, container);
      return;
    }

    const row = document.createElement('div');
    row.className = 'prop-row';

    const label = document.createElement('label');
    label.textContent = key;
    row.appendChild(label);

    if (readOnlyFields.includes(key)) {
      const valSpan = document.createElement('span');
      valSpan.textContent = value;
      valSpan.style.color = 'var(--subtext-color)';
      valSpan.style.fontWeight = 'bold';
      row.appendChild(valSpan);
    } 
    else if (isBooleanValue(value)) {
      const selectControl = createSelectControl(value, (newVal) => {
        obj[key] = newVal;
      });
      row.appendChild(selectControl);
    } 
    else {
      const input = createInputField(value, (newVal) => {
        obj[key] = newVal;
      });
      row.appendChild(input);
    }

    container.appendChild(row);
  });
}