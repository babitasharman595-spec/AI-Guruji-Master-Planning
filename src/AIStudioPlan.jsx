const screens = [
  ["🏠","होम स्क्रीन","आज के टास्क कार्ड और टाइमर"],
  ["🔐","टिकट गेट स्क्रीन","टिकट स्थिति और स्टेप गेट"],
  ["☑️","टास्क ट्रैकर स्क्रीन","काम की सूची, टाइमर और स्थिति"],
  ["🧾","पेज प्रोग्रेस स्क्रीन","पूरे पेज और डिजिटल रसीद"],
  ["💾","बैकअप स्क्रीन","JSON बैकअप और रीस्टोर"],
  ["📊","डेली रिपोर्ट स्क्रीन","दैनिक सारांश और एरर लॉग"],
  ["⚙️","सेटिंग्स स्क्रीन","हिंदी भाषा और स्थानीय सेटिंग"]
];

const statuses = [
  ["VERIFIED","लिखित या वास्तविक प्रमाण से जाँचा गया"],
  ["PARTIAL","काम या प्रमाण अधूरा है"],
  ["BLOCKED","तकनीकी रुकावट या निर्भरता है"],
  ["NOT VERIFIED","अभी जाँच नहीं हुई"]
];

export default function AIStudioPlan() {
  return <section className="panel-section ai-studio-plan" aria-labelledby="ai-studio-plan-title">
    <div className="section-heading">
      <div><div className="section-kicker">STEP 02 · GEMINI PLAN</div><h2 id="ai-studio-plan-title">AI Studio योजना — स्क्रीन संरचना</h2></div>
      <span className="demo-tag">योजना प्राप्त</span>
    </div>
    <p className="ai-plan-note">यह 15 दिसंबर को प्राप्त Gemini planning output का ऐप में दृश्य रूप है। यह Google AI Studio Build रन का प्रमाण नहीं है।</p>
    <div className="ai-plan-screen-grid">
      {screens.map(([icon,title,description],index) => <article className="ai-plan-screen" key={title}>
        <span className="ai-plan-icon" aria-hidden="true">{icon}</span>
        <div><small>स्क्रीन {index+1}</small><strong>{title}</strong><p>{description}</p></div>
      </article>)}
    </div>
    <div className="ai-plan-columns">
      <div className="ai-plan-subcard">
        <h3>स्थिति के नियम</h3>
        {statuses.map(([status,description]) => <p className="ai-plan-status" key={status}><strong>{status}</strong><span>{description}</span></p>)}
      </div>
      <div className="ai-plan-subcard">
        <h3>डेटा फील्ड</h3>
        <p><strong>टास्क:</strong> taskId, titleInHindi, status, timeSpent, lastUpdated, notes</p>
        <p><strong>टिकट:</strong> ticketId, stepFrom, stepTo, gateStatus, approvalTimestamp, deviceSignature</p>
        <p className="ai-plan-note">approvalTimestamp और deviceSignature सुझाव हैं; मालिक की स्वीकृति के बिना लागू नहीं किए गए हैं।</p>
      </div>
    </div>
    <div className="ai-plan-alert">[ALERT - GAP / BACK DETECTED]</div>
    <div className="ai-plan-subcard">
      <h3>मालिक की मंजूरी जरूरी</h3>
      <p>पब्लिश करना · डिलीट करना · खर्च/बिलिंग · सीक्रेट/API Keys</p>
      <h3>आगे का क्रम</h3>
      <ol className="ai-plan-build-list">
        <li>स्टेप 3 — टिकट गेट लॉजिक और स्टेट मशीन</li>
        <li>स्टेप 4 — पेज प्रोग्रेस रसीद जनरेटर</li>
        <li>स्टेप 5 — लोकल JSON बैकअप/रीस्टोर</li>
        <li>स्टेप 6 — डेली रिपोर्ट और एरर लॉग UI</li>
        <li>स्टेप 7 — हिंदी लेबल और मोबाइल फिनिशिंग</li>
      </ol>
    </div>
  </section>;
}
