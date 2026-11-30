package com.lim22739.jarvis

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Bundle
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var pendingPermissionRequest: PermissionRequest? = null

    private val audioPermission =
        registerForActivityResult(
            ActivityResultContracts.RequestPermission()
        ) { granted ->
            val request = pendingPermissionRequest
            pendingPermissionRequest = null

            if (granted) {
                request?.grant(request.resources)
            } else {
                request?.deny()
                Toast.makeText(
                    this,
                    "Izin mikrofon ditolak",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
        }

        webView.addJavascriptInterface(
            JarvisBridge(),
            "AndroidJarvis"
        )

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView,
                url: String
            ): Boolean {
                val uri = Uri.parse(url)

                return if (
                    uri.scheme == "https" &&
                    uri.host == "lim22739.github.io"
                ) {
                    false
                } else {
                    true
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(
                request: PermissionRequest
            ) {
                runOnUiThread {
                    val needsAudio =
                        request.resources.contains(
                            PermissionRequest.RESOURCE_AUDIO_CAPTURE
                        )

                    if (!needsAudio) {
                        request.deny()
                        return@runOnUiThread
                    }

                    if (
                        ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            Manifest.permission.RECORD_AUDIO
                        ) == PackageManager.PERMISSION_GRANTED
                    ) {
                        request.grant(
                            arrayOf(
                                PermissionRequest.RESOURCE_AUDIO_CAPTURE
                            )
                        )
                    } else {
                        pendingPermissionRequest = request
                        audioPermission.launch(
                            Manifest.permission.RECORD_AUDIO
                        )
                    }
                }
            }
        }

        setContentView(webView)

        webView.loadUrl(
            "https://lim22739.github.io/jarvis-assistant/"
        )
    }

    inner class JarvisBridge {

        @JavascriptInterface
        fun getBattery(): Int {
            val manager =
                getSystemService(BATTERY_SERVICE) as BatteryManager

            return manager.getIntProperty(
                BatteryManager.BATTERY_PROPERTY_CAPACITY
            )
        }

        @JavascriptInterface
        fun openWhatsApp() {
            runOnUiThread {
                openApp("com.whatsapp")
            }
        }

        @JavascriptInterface
        fun openYouTube() {
            runOnUiThread {
                openApp("com.google.android.youtube")
            }
        }

        @JavascriptInterface
        fun openSettings() {
            runOnUiThread {
                startActivity(
                    Intent(Settings.ACTION_SETTINGS)
                )
            }
        }

        @JavascriptInterface
        fun openApp(packageName: String) {
            runOnUiThread {
                try {
                    val allowedApps = setOf(
                        "com.whatsapp",
                        "com.google.android.youtube",
                        "com.instagram.android",
                        "com.android.chrome"
                    )

                    if (packageName !in allowedApps) {
                        Toast.makeText(
                            this@MainActivity,
                            "Aplikasi tidak diizinkan",
                            Toast.LENGTH_SHORT
                        ).show()
                        return@runOnUiThread
                    }

                    val launchIntent =
                        packageManager.getLaunchIntentForPackage(
                            packageName
                        )

                    if (launchIntent != null) {
                        startActivity(launchIntent)
                    } else {
                        Toast.makeText(
                            this@MainActivity,
                            "Aplikasi belum terpasang",
                            Toast.LENGTH_SHORT
                        ).show()
                    }

                } catch (e: Exception) {
                    Toast.makeText(
                        this@MainActivity,
                        "Gagal membuka aplikasi",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }
    }

    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
