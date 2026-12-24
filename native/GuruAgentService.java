package com.aiguruji.agent;

import android.accessibilityservice.AccessibilityService;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.graphics.PixelFormat;
import android.os.Bundle;
import android.os.Handler;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.FileWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/** Floating AI Guruji button: runs typed/dictated commands on the front app and checks each result. */
public class GuruAgentService extends AccessibilityService {
  private static final Pattern SENSITIVE = Pattern.compile(
      "pay|buy|purchase|order|delete|remove|publish|post|send|submit|confirm|transfer|भुगतान|खरीद|हटा|भेज|जमा|प्रकाशित",
      Pattern.CASE_INSENSITIVE);
  private final Handler handler = new Handler();
  private final List<String> steps = new ArrayList<>();
  private WindowManager wm;
  private WindowManager.LayoutParams lp;
  private LinearLayout box, panel;
  private EditText goal;
  private TextView status;
  private Button approve;
  private String target = "";
  private int index;
  private boolean paused, running, approved;

  @Override protected void onServiceConnected() {
    wm = (WindowManager) getSystemService(WINDOW_SERVICE);
    box = column();
    button(box, "🙏 AI", v -> show(panel.getVisibility() != View.VISIBLE));
    panel = column();
    panel.setBackgroundColor(0xF0FFFFFF);
    goal = new EditText(this);
    goal.setTextColor(0xFF000000);
    goal.setHint("काम (कीबोर्ड 🎤 से बोलें): लिखो Name = Ram, क्लिक Submit");
    panel.addView(goal);
    button(panel, "🎯 छूकर चुनें", v -> pick());
    button(panel, "▶ शुरू", v -> start());
    button(panel, "⏸ रोकें / ▶ जारी", v -> { paused = !paused; if (running) { say(paused ? "PAUSED" : "जारी"); if (!paused) next(0); } });
    button(panel, "⏹ बंद", v -> finishRun("STOPPED"));
    button(panel, "💾 काम सेव करें", v -> {
      getSharedPreferences("guru", MODE_PRIVATE).edit().putString("flow", goal.getText().toString()).apply();
      say("फ़ोन में सेव हुआ");
    });
    button(panel, "📂 सेव काम लाएँ", v -> goal.setText(getSharedPreferences("guru", MODE_PRIVATE).getString("flow", "")));
    approve = button(panel, "✅ मंज़ूरी दें", v -> { approved = true; approve.setVisibility(View.GONE); next(0); });
    approve.setVisibility(View.GONE);
    status = new TextView(this);
    status.setTextColor(0xFF000000);
    panel.addView(status);
    panel.setVisibility(View.GONE);
    box.addView(panel);
    lp = new WindowManager.LayoutParams(-2, -2, WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, PixelFormat.TRANSLUCENT);
    lp.gravity = Gravity.TOP | Gravity.END;
    lp.y = 200;
    wm.addView(box, lp);
  }

  private LinearLayout column() { LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); return l; }

  private Button button(LinearLayout parent, String text, View.OnClickListener l) {
    Button b = new Button(this);
    b.setText(text);
    b.setOnClickListener(l);
    parent.addView(b);
    return b;
  }

  /** Panel open = focusable so the keyboard works. */
  private void show(boolean open) {
    panel.setVisibility(open ? View.VISIBLE : View.GONE);
    lp.flags = open ? WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL : WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;
    wm.updateViewLayout(box, lp);
  }

  /** The next tap picks a button or field and adds its command; nothing is clicked. */
  private void pick() {
    if (running) finishRun("STOPPED");
    show(false);
    final View cover = new View(this);
    cover.setBackgroundColor(0x220000FF);
    cover.setOnTouchListener((v, e) -> {
      if (e.getAction() == android.view.MotionEvent.ACTION_UP) {
        wm.removeView(cover);
        picked((int) e.getRawX(), (int) e.getRawY());
      }
      return true;
    });
    wm.addView(cover, new WindowManager.LayoutParams(-1, -1, WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN, PixelFormat.TRANSLUCENT));
  }

  private void picked(int x, int y) {
    List<AccessibilityNodeInfo> nodes = new ArrayList<>();
    collect(appRoot(), nodes);
    android.graphics.Rect r = new android.graphics.Rect();
    AccessibilityNodeInfo best = null;
    long area = Long.MAX_VALUE;
    for (AccessibilityNodeInfo n : nodes) {
      n.getBoundsInScreen(r);
      long a = (long) r.width() * r.height();
      if (r.contains(x, y) && a <= area && (n.isEditable() || !label(n).isEmpty())) { best = n; area = a; }
    }
    show(true);
    String name = best == null ? "" : label(best).split("[,\\n]")[0].trim();
    if (name.isEmpty()) { say("BLOCKED: इस जगह का नाम नहीं मिला"); return; }
    String old = goal.getText().toString().trim();
    goal.setText((old.isEmpty() ? "" : old + ", ") + (best.isEditable() ? "लिखो " + name + " = " : "क्लिक " + name));
    goal.setSelection(goal.length());
  }

  private void start() {
    handler.removeCallbacksAndMessages(null);
    steps.clear();
    for (String s : goal.getText().toString().split("[,\\n]|फिर")) if (!s.trim().isEmpty()) steps.add(s.trim());
    AccessibilityNodeInfo root = appRoot();
    if (steps.isEmpty() || root == null) { say("BLOCKED: काम या टारगेट स्क्रीन नहीं मिली"); return; }
    target = String.valueOf(root.getPackageName());
    index = 0; running = true; paused = false; approved = false;
    lp.flags = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;
    wm.updateViewLayout(box, lp);
    say("टारगेट: " + target);
    next(500);
  }

  private void next(long delay) { handler.removeCallbacksAndMessages(null); handler.postDelayed(this::step, delay); }

  private void step() {
    if (!running || paused) return;
    if (index >= steps.size()) { finishRun("पूरा हुआ"); return; }
    AccessibilityNodeInfo root = appRoot();
    if (root == null || !target.contentEquals(String.valueOf(root.getPackageName()))) { finishRun("BLOCKED: टारगेट स्क्रीन बदल गई"); return; }
    String cmd = steps.get(index);
    String[] p = cmd.split("\\s+", 2);
    String verb = p[0].toLowerCase(), arg = p.length > 1 ? p[1].trim() : "";
    List<AccessibilityNodeInfo> nodes = new ArrayList<>();
    collect(root, nodes);
    if (verb.equals("क्लिक") || verb.equals("click")) {
      AccessibilityNodeInfo n = find(nodes, arg);
      while (n != null && !n.isClickable()) n = n.getParent();
      if (n == null) { finishRun("BLOCKED: नहीं मिला: " + arg); return; }
      if (SENSITIVE.matcher(arg + " " + label(n)).find() && !approved) { ask("मंज़ूरी चाहिए: " + cmd); return; }
      approved = false;
      final String before = snapshot(nodes);
      boolean ok = n.performAction(AccessibilityNodeInfo.ACTION_CLICK);
      index++;
      handler.postDelayed(() -> {
        AccessibilityNodeInfo r = appRoot();
        List<AccessibilityNodeInfo> after = new ArrayList<>();
        if (r != null) collect(r, after);
        say(cmd + " → " + (!ok ? "FAILED" : before.equals(snapshot(after)) ? "NOT VERIFIED (स्क्रीन नहीं बदली)" : "PARTIAL (स्क्रीन बदली, नतीजा देखें)"));
        next(300);
      }, 1500);
      return;
    }
    if (verb.equals("लिखो") || verb.equals("type") || verb.equals("पेस्ट") || verb.equals("paste")) {
      boolean paste = verb.equals("पेस्ट") || verb.equals("paste");
      String[] kv = arg.split("=", 2);
      AccessibilityNodeInfo f = field(nodes, kv[0].trim());
      if (f == null || (!paste && kv.length < 2)) { finishRun("BLOCKED: फ़ील्ड/मान नहीं मिला: " + arg); return; }
      if (f.isPassword()) { finishRun("BLOCKED: पासवर्ड आप खुद भरें"); return; }
      boolean ok;
      if (paste) ok = f.performAction(AccessibilityNodeInfo.ACTION_PASTE);
      else {
        Bundle b = new Bundle();
        b.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, kv[1].trim());
        ok = f.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, b);
      }
      index++;
      handler.postDelayed(() -> {
        f.refresh();
        boolean good = ok && !paste && kv[1].trim().contentEquals(String.valueOf(f.getText()));
        say(cmd + " → " + (good ? "VERIFIED" : ok ? "NOT VERIFIED" : "FAILED"));
        next(300);
      }, 800);
      return;
    }
    if (verb.equals("कॉपी") || verb.equals("copy")) {
      AccessibilityNodeInfo n = find(nodes, arg);
      if (n == null) { finishRun("BLOCKED: नहीं मिला: " + arg); return; }
      ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("guru", label(n)));
      say(cmd + " → PARTIAL (कॉपी भेजा गया)");
    } else if (verb.equals("स्क्रॉल") || verb.equals("scroll")) {
      boolean ok = false;
      for (AccessibilityNodeInfo n : nodes) if (n.isScrollable()) { ok = n.performAction(AccessibilityNodeInfo.ACTION_SCROLL_FORWARD); break; }
      say(cmd + " → " + (ok ? "PARTIAL" : "FAILED"));
    } else if (verb.equals("पीछे") || verb.equals("back")) {
      say(cmd + " → " + (performGlobalAction(GLOBAL_ACTION_BACK) ? "PARTIAL" : "FAILED"));
    } else { finishRun("BLOCKED: समझ नहीं आया: " + cmd); return; }
    index++;
    next(1200);
  }

  private void ask(String why) { say(why); approve.setVisibility(View.VISIBLE); panel.setVisibility(View.VISIBLE); }

  private AccessibilityNodeInfo appRoot() {
    for (AccessibilityWindowInfo w : getWindows())
      if (w.getType() == AccessibilityWindowInfo.TYPE_APPLICATION && w.getRoot() != null) return w.getRoot();
    return null;
  }

  private void collect(AccessibilityNodeInfo n, List<AccessibilityNodeInfo> out) {
    if (n == null || out.size() > 1500) return;
    if (n.isVisibleToUser()) out.add(n);
    for (int i = 0; i < n.getChildCount(); i++) collect(n.getChild(i), out);
  }

  private String label(AccessibilityNodeInfo n) {
    StringBuilder s = new StringBuilder();
    if (n.getText() != null) s.append(n.getText()).append(' ');
    if (n.getContentDescription() != null) s.append(n.getContentDescription()).append(' ');
    try {
      Object hint = AccessibilityNodeInfo.class.getMethod("getHintText").invoke(n);
      if (hint != null) s.append(hint);
    } catch (Exception ignored) { }
    return s.toString().trim();
  }

  private AccessibilityNodeInfo find(List<AccessibilityNodeInfo> nodes, String q) {
    if (q.isEmpty()) return null;
    String want = q.toLowerCase();
    for (AccessibilityNodeInfo n : nodes) if (label(n).equalsIgnoreCase(q)) return n;
    for (AccessibilityNodeInfo n : nodes) if (label(n).toLowerCase().contains(want)) return n;
    return null;
  }

  /** A matching input box, or the first input box after a matching caption. */
  private AccessibilityNodeInfo field(List<AccessibilityNodeInfo> nodes, String q) {
    if (q.isEmpty()) return null;
    String want = q.toLowerCase();
    for (AccessibilityNodeInfo n : nodes) if (n.isEditable() && label(n).toLowerCase().contains(want)) return n;
    boolean seen = false;
    for (AccessibilityNodeInfo n : nodes) {
      if (seen && n.isEditable()) return n;
      if (label(n).toLowerCase().contains(want)) seen = true;
    }
    return null;
  }

  private String snapshot(List<AccessibilityNodeInfo> nodes) {
    StringBuilder s = new StringBuilder();
    for (AccessibilityNodeInfo n : nodes) s.append(label(n)).append('|');
    return s.toString();
  }

  private void say(String msg) {
    status.setText(msg + "\n" + status.getText());
    try (FileWriter w = new FileWriter(getFilesDir() + "/agent-history.log", true)) {
      w.write(System.currentTimeMillis() + " " + msg + "\n");
    } catch (Exception ignored) { }
  }

  private void finishRun(String why) {
    running = false;
    handler.removeCallbacksAndMessages(null);
    approve.setVisibility(View.GONE);
    say(why);
    panel.setVisibility(View.VISIBLE);
  }

  @Override public void onAccessibilityEvent(AccessibilityEvent event) { }
  @Override public void onInterrupt() { finishRun("STOPPED"); }
  @Override public void onDestroy() { handler.removeCallbacksAndMessages(null); if (box != null) wm.removeView(box); super.onDestroy(); }
}
