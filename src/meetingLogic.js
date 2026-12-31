// ऐप का अपना कॉपी किया हुआ प्रश्न, जो जवाब के बॉक्स में नहीं जाना चाहिए
const OWN_LINES = ['इन रायों के आधार पर सॉफ़्टवेयर का काम', 'इस मीटिंग में अपनी राय हिंदी में दें'];
export const isOwnPrompt = (text = '') => OWN_LINES.some((line) => String(text).includes(line));

export function cleanMeeting(saved) {
  const topic = typeof saved?.topic === 'string' && !isOwnPrompt(saved.topic) ? saved.topic : '';
  const replies = Object.fromEntries(Object.entries(saved?.replies || {}).filter(([, v]) => typeof v === 'string' && !isOwnPrompt(v)));
  return { topic, replies };
}
