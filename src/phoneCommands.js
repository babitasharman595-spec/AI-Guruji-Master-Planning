// बोले गए वाक्य को फ़ोन के कदमों में बदलता है ("फिर" से कई कदम)
const RISKY = /pay|send|delete|buy|otp|password|भुगतान|पेमेंट|भेज|मिटा|डिलीट|खरीद|ओटीपी|पासवर्ड/i;
const RULES = [
  [/^(.+?) (खोलो|खोलें|open)$/i, 'open'], [/^(.+?) (दबाओ|दबाएं|click)$/i, 'click'], [/^(.+?) (लिखो|लिखें|type)$/i, 'type'],
  [/^(नीचे( करो)?|scroll down)$/i, 'down'], [/^(ऊपर( करो)?|scroll up)$/i, 'up'], [/^(पीछे( जाओ)?|back)$/i, 'back'], [/^(होम|home)$/i, 'home']
];
export function parseCommand(text) {
  const steps = [];
  for (const part of String(text).split(/ फिर | then /i).map((p) => p.trim()).filter(Boolean)) {
    if (RISKY.test(part)) return { error: 'भुगतान, भेजना, मिटाना या OTP का काम आप खुद करें।' };
    const rule = RULES.find(([re]) => re.test(part));
    if (!rule) return { error: 'यह आदेश समझ नहीं आया: ' + part };
    steps.push({ action: rule[1], value: ['open', 'click', 'type'].includes(rule[1]) ? part.match(rule[0])[1] : '' });
  }
  return steps.length ? { steps } : { error: 'आदेश बोलिए।' };
}
