package de.nico.glimmerholm;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private static final int BG = Color.rgb(0x0f, 0x0b, 0x09);
    private WebView web;
    private int insL, insT, insR, insB;
    private boolean pageReady;
    private static final int REQ_EXPORT = 41, REQ_IMPORT = 42;
    private String pendingJson;

    /** Brücke für Spielstand-Backup als Datei (Speicherort wählt der Nutzer). */
    public class Bridge {
        @JavascriptInterface
        public void exportSave(String name, String json) {
            runOnUiThread(() -> {
                pendingJson = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, name);
                try { startActivityForResult(i, REQ_EXPORT); } catch (Exception e) { js("__appExported(false)"); }
            });
        }

        @JavascriptInterface
        public void importSave() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try { startActivityForResult(i, REQ_IMPORT); } catch (Exception ignored) { }
            });
        }
    }

    private void js(String code) { if (web != null) web.evaluateJavascript(code, null); }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        Uri uri = (res == RESULT_OK && data != null) ? data.getData() : null;
        if (req == REQ_EXPORT) {
            boolean ok = false;
            if (uri != null && pendingJson != null) {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    out.write(pendingJson.getBytes(StandardCharsets.UTF_8)); ok = true;
                } catch (Exception ignored) { }
            }
            pendingJson = null;
            js("window.__appExported&&__appExported(" + ok + ")");
        } else if (req == REQ_IMPORT && uri != null) {
            try (InputStream in = getContentResolver().openInputStream(uri);
                 BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
                StringBuilder sb = new StringBuilder(); String line; int n = 0;
                while ((line = r.readLine()) != null && n < 2_000_000) { sb.append(line).append('\n'); n += line.length(); }
                js("window.__appImport&&__appImport(" + JSONObject.quote(sb.toString()) + ")");
            } catch (Exception e) { js("toast('Datei konnte nicht gelesen werden.')"); }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebView(this);
        web.setBackgroundColor(BG);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if ("file".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                pageReady = true;
                pushInsets();
            }
        });

        // Kamera-Loch / abgerundete Ecken: Abstände an das Spiel weitergeben.
        web.setOnApplyWindowInsetsListener((v, insets) -> {
            readInsets(insets);
            pushInsets();
            return insets;
        });

        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        setContentView(web);
        hideBars();
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("file:///android_asset/index.html");
    }

    private void readInsets(WindowInsets insets) {
        if (Build.VERSION.SDK_INT < 28) return;
        DisplayCutout c = insets.getDisplayCutout();
        float d = getResources().getDisplayMetrics().density;
        if (c == null) { insL = insT = insR = insB = 0; return; }
        insL = Math.round(c.getSafeInsetLeft() / d);
        insT = Math.round(c.getSafeInsetTop() / d);
        insR = Math.round(c.getSafeInsetRight() / d);
        insB = Math.round(c.getSafeInsetBottom() / d);
    }

    private void pushInsets() {
        if (web == null || !pageReady) return;
        web.evaluateJavascript("window.__appInsets&&__appInsets(" + insL + "," + insT + "," + insR + "," + insB + ")", null);
    }

    /** Vollbild wie ein Handyspiel: Leisten weg, Wischen vom Rand holt sie kurz zurück. */
    @SuppressWarnings("deprecation")
    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    private void saveGame() {
        if (web != null) web.evaluateJavascript("window.__appSave&&__appSave()", null);
    }

    @Override
    protected void onPause() {
        saveGame();
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        hideBars();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        // Erst offene Fenster im Spiel schließen, sonst App in den Hintergrund (Spielstand speichern).
        web.evaluateJavascript("window.__appBack?__appBack():false", r -> {
            if (!"true".equals(r)) {
                saveGame();
                moveTaskToBack(true);
            }
        });
    }
}
