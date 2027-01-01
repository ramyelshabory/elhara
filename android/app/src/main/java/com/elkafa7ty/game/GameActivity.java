package com.elkafa7ty.game;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Shows the game page that is packed inside the app, with the sounds of its radio. It never opens anything from the network. */
public class GameActivity extends Activity {
    /** A fixed address of our own, so what the player saves stays in one place from one version to the next. */
    private static final String HOME = "https://game.elkafa7ty.invalid/";
    private static final String PRIVACY = "https://ramyelshabory.github.io/elhara/privacy.html";
    private static final int ASK_MIC = 7;
    private WebView web;
    /** The page waiting for the player to allow the microphone. */
    private PermissionRequest micAsk;
    private long lastBack;
    /** Off while the player wants to see the clock and the battery. */
    private boolean full = true;

    /** What the page may ask of the phone. Its presence also tells the page that this shell takes care of the back button. */
    private final class Shell {
        /** Opens the phone's own share list. The player picks who gets the text, or nobody. */
        @JavascriptInterface
        public void share(String text) {
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            open(Intent.createChooser(send, null));
        }

        /** The button on the screen shows or hides the phone's own bars. */
        @JavascriptInterface
        public void full(boolean on) {
            runOnUiThread(() -> {
                full = on;
                hideBars();
            });
        }

        /** The exit button: the page has saved and asked already. */
        @JavascriptInterface
        public void quit() {
            runOnUiThread(GameActivity.this::finishAndRemoveTask);
        }

        /** One fixed page, so the game can never send the player anywhere else. */
        @JavascriptInterface
        public void openPrivacy() {
            open(new Intent(Intent.ACTION_VIEW, Uri.parse(PRIVACY)));
        }

        private void open(Intent intent) {
            runOnUiThread(() -> {
                try {
                    startActivity(intent);
                } catch (ActivityNotFoundException none) {
                    Toast.makeText(GameActivity.this, R.string.no_app, Toast.LENGTH_SHORT).show();
                }
            });
        }
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        openGame();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void openGame() {
        web = new WebView(this);
        web.setBackgroundColor(0xFFF7F1E6);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        // The layout is made for the game's own text sizes.
        settings.setTextZoom(100);
        web.addJavascriptInterface(new Shell(), "KefahApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (HOME.equals(request.getUrl().toString())) {
                    try {
                        return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                    } catch (IOException missing) {
                        return nothing();
                    }
                }
                // The sounds of the radio, packed beside the page. Only plain names are looked up.
                String address = request.getUrl().toString();
                if (address.startsWith(HOME + "radio/")) {
                    String name = address.substring(HOME.length() + 6);
                    if (!name.matches("[a-z0-9-]+\\.mp3")) return nothing();
                    try {
                        return new WebResourceResponse("audio/mpeg", null, getAssets().open("radio/" + name));
                    } catch (IOException missing) {
                        return nothing();
                    }
                }
                String scheme = request.getUrl().getScheme();
                return "blob".equals(scheme) || "data".equals(scheme) ? null : nothing();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString());
            }

            /** Android may kill the drawing process when memory is short. The game starts again from its last save. */
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                view.destroy();
                openGame();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            /** The microphone, for our own page only, and nothing else. */
            @Override
            public void onPermissionRequest(PermissionRequest ask) {
                boolean ours = HOME.equals(ask.getOrigin().toString()) || HOME.equals(ask.getOrigin() + "/");
                String[] wanted = ask.getResources();
                if (!ours || wanted.length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(wanted[0])) {
                    ask.deny();
                } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    ask.grant(wanted);
                } else {
                    if (micAsk != null) micAsk.deny();
                    micAsk = ask;
                    requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, ASK_MIC);
                }
            }

            @Override
            public void onPermissionRequestCanceled(PermissionRequest ask) {
                if (ask == micAsk) micAsk = null;
            }
        });
        setContentView(web);
        web.loadUrl(HOME);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] answers) {
        super.onRequestPermissionsResult(code, names, answers);
        if (code != ASK_MIC || micAsk == null) return;
        if (answers.length > 0 && answers[0] == PackageManager.PERMISSION_GRANTED) micAsk.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else micAsk.deny();
        micAsk = null;
    }

    private static WebResourceResponse nothing() {
        WebResourceResponse empty = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        empty.setStatusCodeAndReasonPhrase(404, "Not Found");
        return empty;
    }

    private void back() {
        web.evaluateJavascript("window.kefahBack ? kefahBack() : false", handled -> {
            if ("true".equals(handled)) return;
            long now = SystemClock.elapsedRealtime();
            if (now - lastBack < 2500) finish();
            else Toast.makeText(this, R.string.back_again, Toast.LENGTH_SHORT).show();
            lastBack = now;
        });
    }

    /** Phones before Android 13. Newer ones use the callback registered in onCreate. */
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        back();
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) hideBars();
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(!full);
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars == null) return;
            bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (full) bars.hide(WindowInsets.Type.systemBars());
            else bars.show(WindowInsets.Type.systemBars());
        } else if (!full) {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    protected void onPause() {
        // The page hears this as "hidden": it pauses the shift, saves, and goes quiet.
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
