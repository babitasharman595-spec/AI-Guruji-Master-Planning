package __PKG__;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.content.pm.ResolveInfo;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import org.json.JSONArray;
import org.json.JSONObject;

public class GuruControlService extends AccessibilityService {
    static GuruControlService instance;
    private final Handler handler = new Handler(Looper.getMainLooper());

    @Override protected void onServiceConnected() { instance = this; }
    @Override public boolean onUnbind(Intent i) { instance = null; stop(); return false; }
    @Override public void onAccessibilityEvent(AccessibilityEvent e) {}
    @Override public void onInterrupt() { stop(); }

    void stop() { handler.removeCallbacksAndMessages(null); }

    void run(JSONArray steps) {
        stop();
        for (int i = 0; i < steps.length(); i++) {
            JSONObject s = steps.optJSONObject(i);
            if (s != null) handler.postDelayed(() -> act(s.optString("action"), s.optString("value")), i * 2500L);
        }
    }

    private void act(String action, String value) {
        if (action.equals("back")) { performGlobalAction(GLOBAL_ACTION_BACK); return; }
        if (action.equals("home")) { performGlobalAction(GLOBAL_ACTION_HOME); return; }
        if (action.equals("open")) { open(value); return; }
        AccessibilityNodeInfo root = getRootInActiveWindow();
        // बैंक और UPI ऐप में कोई कदम नहीं
        if (root == null || String.valueOf(root.getPackageName()).matches("(?i).*(bank|paytm|phonepe|paisa|upi|wallet).*")) { stop(); return; }
        if (action.equals("click")) {
            for (AccessibilityNodeInfo n : root.findAccessibilityNodeInfosByText(value)) {
                while (n != null && !n.isClickable()) n = n.getParent();
                if (n != null) { n.performAction(AccessibilityNodeInfo.ACTION_CLICK); return; }
            }
            stop();
        } else if (action.equals("type")) {
            AccessibilityNodeInfo f = root.findFocus(AccessibilityNodeInfo.FOCUS_INPUT);
            if (f == null || f.isPassword()) { stop(); return; }
            Bundle b = new Bundle();
            b.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, value);
            f.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, b);
        } else {
            scroll(root, action.equals("down") ? AccessibilityNodeInfo.ACTION_SCROLL_FORWARD : AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD);
        }
    }

    private boolean scroll(AccessibilityNodeInfo n, int direction) {
        if (n == null) return false;
        if (n.isScrollable() && n.performAction(direction)) return true;
        for (int i = 0; i < n.getChildCount(); i++) if (scroll(n.getChild(i), direction)) return true;
        return false;
    }

    private void open(String name) {
        Intent query = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        for (ResolveInfo r : getPackageManager().queryIntentActivities(query, 0)) {
            if (r.loadLabel(getPackageManager()).toString().equalsIgnoreCase(name)) {
                Intent launch = getPackageManager().getLaunchIntentForPackage(r.activityInfo.packageName);
                if (launch != null) { startActivity(launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; }
            }
        }
        stop();
    }
}
