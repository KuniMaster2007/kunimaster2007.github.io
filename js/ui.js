import { readOnlyFields, state } from './config.js';

export function getItemLabel(item, fallbackKey) {
  if (typeof item !== 'object' || item === null) return String(fallbackKey);
  
  for (const nameKey of readOnlyFields) {
    if (item[nameKey] !== undefined && item[nameKey] !== null) {
      return String(item[nameKey]);
    }
  }
  
  if (item.name !== undefined && item.name !== null) return String(item.name);

  const keys = Object.keys(item);
  const stringProp = keys.find(k => typeof item[k] === 'string' && item[k].length > 0 && item[k].length < 40);
  if (stringProp) return String(item[stringProp]);

  const fallbackWord = state.currentLang === 'ru' ? '������' : 'Object';
  return typeof fallbackKey === 'number' ? `${fallbackWord} #${fallbackKey + 1}` : String(fallbackKey);
}

export function isBooleanValue(val) {
  if (typeof val === 'boolean') return true;
  if (typeof val === 'string') {
    const lower = val.trim().toLowerCase();
    return lower === 'true' || lower === 'false';
  }
  return false;
}

export function createSelectControl(initialValue, onUpdate) {
  const isStringBool = typeof initialValue === 'string';
  const initialBoolState = isStringBool 
    ? initialValue.trim().toLowerCase() === 'true' 
    : Boolean(initialValue);

  const select = document.createElement('select');
  select.style.padding = '6px 10px';
  select.style.borderRadius = '4px';
  select.style.fontSize = '13px';
  select.style.width = '200px';
  select.style.cursor = 'pointer';

  const optionTrue = document.createElement('option');
  optionTrue.value = 'true';
  optionTrue.textContent = 'true';

  const optionFalse = document.createElement('option');
  optionFalse.value = 'false';
  optionFalse.textContent = 'false';

  select.appendChild(optionTrue);
  select.appendChild(optionFalse);

  select.value = initialBoolState ? 'true' : 'false';

  select.addEventListener('change', (e) => {
    const isTrueSelected = e.target.value === 'true';

    if (isStringBool) {
      const isUpper = initialValue === 'TRUE' || initialValue === 'FALSE';
      const isCapital = initialValue === 'True' || initialValue === 'False';
      
      if (isUpper) {
        onUpdate(isTrueSelected ? 'TRUE' : 'FALSE');
      } else if (isCapital) {
        onUpdate(isTrueSelected ? 'True' : 'False');
      } else {
        onUpdate(isTrueSelected ? 'true' : 'false');
      }
    } else {
      onUpdate(isTrueSelected);
    }
  });

  return select;
}

export function createInputField(initialValue, onUpdate) {
  const input = document.createElement('input');
  const isNumber = typeof initialValue === 'number';

  input.type = 'text';
  input.value = initialValue !== undefined && initialValue !== null ? initialValue : '';
  input.style.padding = '6px 10px';
  input.style.borderRadius = '4px';
  input.style.fontSize = '13px';
  input.style.width = '200px';

  input.addEventListener('input', (e) => {
    let val = e.target.value;

    if (isNumber) {
      val = val.replace(',', '.');
      val = val.replace(/[^0-9.-]/g, '');

      if ((val.match(/-/g) || []).length > 1) {
        val = val.replace(/-/g, (match, offset) => (offset === 0 ? '-' : ''));
      }
      if (val.indexOf('-') > 0) {
        val = val.replace('-', '');
      }

      const parts = val.split('.');
      if (parts.length > 2) {
        val = parts[0] + '.' + parts.slice(1).join('');
      }

      e.target.value = val;

      if (val === '' || val === '-') {
        onUpdate(0);
      } else {
        const parsed = Number(val);
        onUpdate(isNaN(parsed) ? 0 : parsed);
      }
    } else {
      onUpdate(val);
    }
  });

  return input;
}