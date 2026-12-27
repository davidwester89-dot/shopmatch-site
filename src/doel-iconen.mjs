// Lijniconen bij vraag 1 van de match op de homepage (24 px, lijn 1,7).
const D = {
  site: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.2 6.8h.01M8.6 6.8h.01"/>',
  diensten: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15.2l2.2 2.2 4-4.2"/>',
  shop: '<path d="M5.5 8.5h13l-1 11a1.8 1.8 0 0 1-1.8 1.6H8.3a1.8 1.8 0 0 1-1.8-1.6z"/><path d="M8.8 11V7a3.2 3.2 0 0 1 6.4 0v4"/>',
  winkel: '<path d="M4 9.5 5.5 4h13L20 9.5M5.5 12v8.5h13V12"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0zM10 20.5v-5h4v5"/>',
};
export const doelIcoon = (id) => (D[id] ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${D[id]}</svg>` : '');
