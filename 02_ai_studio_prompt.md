# 02_ai_studio_prompt.md — STEP-2 (Google AI Studio / Gemini) locked output
Ticket: #t-v1 / TKT-AI_GURUJI-STEP2-001
Date: 2026-12-15
Status: STEP-2 OUTPUT RECEIVED (real Gemini response). Gaps accepted by Owner to be filled later (see Known gaps).
Step-3 gate: eligible to open on Owner's instruction; NOT marked 100% complete.

## How this was run (exact)
- Route: Google AI Studio (Gemini) connector via Zapier, model gemini-3.5-flash-lite, apiVersion v1beta, temperature 0.2, maxOutputTokens 2500.
- NOT run in the AI Studio "Build" web UI (AIJ-002 checklist items for the Build UI remain unchecked).
- Earlier connectivity test: tasks/STEP-2-GEMINI-API-TEST-EVIDENCE-2026-12-15.md (read-back sha verified).

## Prompt sent
PLANNING ONLY. No code, no database/auth/API keys/billing/integrations/publishing/deployment.
Project: AI Guruji (separate project), phone-first Android-friendly planning dashboard, simple Hindi labels. Existing: React 18 + Vite + Capacitor; task tracker + timer, ticket gate Step-2 -> Step-3, page progress receipt, JSON backup/restore, local storage only.
Asked for, in Hindi, under 600 words: 1 dashboard screens (max 7); 2 status vocabulary VERIFIED/PARTIAL/BLOCKED/NOT VERIFIED; 3 task and ticket field names; 4 error/gap handling with line "[ALERT - GAP / BACK DETECTED]"; 5 daily report + error log fields; 6 owner-approval list; 7 ordered build checklist Step 3 to Step 7.

## Actual Gemini output (verbatim)
**1. डैशबोर्ड स्क्रीन सूची**
1. होम स्क्रीन: आज के कार्यों और उनकी स्थिति दिखाने के लिए। सामग्री: आज के टास्क कार्ड और टाइमर।
2. टिकट गेट स्क्रीन: स्टेप-2 से स्टेप-3 में जाने की अनुमति देने के लिए। सामग्री: टिकट स्टेटस और गेट अनलॉक बटन।
3. टास्क ट्रैकर स्क्रीन: कार्यों को ट्रैक और टाइमर चलाने के लिए। सामग्री: टास्क लिस्ट, प्ले/पॉज़ टाइमर, स्टेटस ड्रॉपडाउन।
4. पेज प्रोग्रेस स्क्रीन: पेज की प्रगति की रसीद दिखाने के लिए। सामग्री: पूर्ण हुए पेजों की सूची और डिजिटल रसीद।
5. बैकअप स्क्रीन: डेटा का JSON बैकअप लेने और पुनर्स्थापित करने के लिए। सामग्री: एक्सपोर्ट/इंपोर्ट JSON बटन।
6. डेली रिपोर्ट स्क्रीन: दैनिक प्रगति और एरर लॉग देखने के लिए। सामग्री: आज का सारांश और एरर लॉग सूची।
7. सेटिंग्स स्क्रीन: ऐप की स्थानीय सेटिंग के लिए। सामग्री: भाषा (हिंदी) टॉगल और लोकल स्टोरेज डेटा रीसेट।

**2. स्टेटस शब्दावली और नियम**
- VERIFIED: केवल तब जब आउटपुट या डेटा की लिखित/भौतिक जाँच हो चुकी हो (बिना प्रमाण COMPLETE शब्द वर्जित)।
- PARTIAL: जब कार्य आधा हुआ हो या डेटा अधूरा हो।
- BLOCKED: जब कोई तकनीकी रुकावट या निर्भरता अटकी हो।
- NOT VERIFIED: नया या अनपरीक्षित कार्य।

**3. डेटा फील्ड्स (केवल नाम)**
- प्रति टास्क: taskId, titleInHindi, status, timeSpent, lastUpdated, notes
- प्रति टिकट: ticketId, stepFrom, stepTo, gateStatus, approvalTimestamp, deviceSignature

**4. एरर और गैप हैंडलिंग**
- अलर्ट लाइन: [ALERT - GAP / BACK DETECTED]
- प्रकटन नियम: जब कोई यूज़र बिना स्टेप-2 पास किए सीधे स्टेप-3 का प्रयास करे या लोकल डेटा में क्रम टूटे (Sequence Gap)।

**5. डेली रिपोर्ट और एरर लॉग (केवल फील्ड्स)**
- डेली रिपोर्ट: reportDate, totalTasks, verifiedCount, blockedCount, totalTimeSpent
- एरर लॉग: logId, timestamp, errorCode, screenName, userAction

**6. ओनर-अप्रूवल सूची**
- पब्लिश, डिलीट, स्पेंड/बिलिंग, सीक्रेट्स/API Keys: अनुमति केवल ओनर के पास; चैट में कभी साझा नहीं।

**7. ऑर्डर्ड बिल्ड चेकलिस्ट (स्टेप 3 से 7)**
- स्टेप 3: टिकट गेट लॉजिक और स्टेट मशीन
- स्टेप 4: पेज प्रोग्रेस रसीद जेनरेटर
- स्टेप 5: JSON बैकअप/रिस्टोर को लोकल स्टोरेज से जोड़ना
- स्टेप 6: डेली रिपोर्ट और एरर लॉग UI
- स्टेप 7: हिंदी लेबल और मोबाइल-फर्स्ट UI की अंतिम फिनिशिंग

## Known gaps (Owner: fill later)
1. Step-1 details/proof still missing.
2. Plan not yet run in the AI Studio Build UI.
3. Output is a plan only; no screen of the app was generated or tested.
4. Note: the plan's field list (deviceSignature, approvalTimestamp) is a Gemini suggestion, not an approved spec.
