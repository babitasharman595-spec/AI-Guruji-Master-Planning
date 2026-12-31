// Guruji की याददाश्त और खुद-काम इंजन। डेटा सिर्फ़ इसी फ़ोन में रहता है।
export const MEMORY_KEY = 'guruji-memory';
export const TOOL_URLS = {
  chrome: 'https://www.google.com/search?q=', google: 'https://www.google.com/search?q=',
  youtube: 'https://www.youtube.com/results?search_query=', maps: 'https://www.google.com/maps/search/',
  whatsapp: 'https://web.whatsapp.com', gmail: 'https://mail.google.com', drive: 'https://drive.google.com',
  sheets: 'https://sheets.google.com', facebook: 'https://facebook.com', telegram: 'https://web.telegram.org'
};
const SEARCH = ['chrome', 'google', 'youtube', 'maps'];
const SECRET = /password|passcode|otp|api[ _-]?key|token|cvv|\bpin\b|पासवर्ड|ओटीपी|पिन|\d{9,}|AIza/i;
const empty = () => ({ facts: [], chat: [], tasks: [] });

export function loadMemory(store) {
  try { return { ...empty(), ...JSON.parse(store.getItem(MEMORY_KEY) || '{}') }; } catch { return empty(); }
}
export function saveMemory(store, memory) {
  try { store.setItem(MEMORY_KEY, JSON.stringify(memory)); return true; } catch { return false; }
}
export function memoryText(m) {
  return 'याद बातें: ' + JSON.stringify(m.facts) + '\nबाकी काम: ' + JSON.stringify(m.tasks) +
    '\nपिछली बातचीत: ' + JSON.stringify(m.chat);
}
export function parsePlan(raw) {
  try {
    const p = JSON.parse(String(raw).replace(/^```(json)?|```$/g, '').trim());
    const list = (v) => (Array.isArray(v) ? v : []);
    return { reply: String(p.reply || ''), remember: list(p.remember), addTasks: list(p.addTasks),
      doneTasks: list(p.doneTasks), open: p.open && TOOL_URLS[p.open.tool] ? p.open : null };
  } catch { return { reply: String(raw), remember: [], addTasks: [], doneTasks: [], open: null }; }
}
export function applyPlan(m, userText, plan) {
  const clean = (list) => list.filter((x) => typeof x === 'string' && x && !SECRET.test(x));
  return {
    facts: [...new Set([...m.facts, ...clean(plan.remember)])].slice(-500),
    tasks: [...new Set([...m.tasks, ...clean(plan.addTasks)])].filter((t) => !plan.doneTasks.includes(t)).slice(-100),
    chat: [...m.chat, ...(SECRET.test(userText + plan.reply) ? [] : [{ u: userText.slice(0, 500), g: plan.reply.slice(0, 500) }])].slice(-30)
  };
}
export function actionUrl(open) {
  if (!open) return '';
  return TOOL_URLS[open.tool] + (SEARCH.includes(open.tool) ? encodeURIComponent(open.query || '') : '');
}
