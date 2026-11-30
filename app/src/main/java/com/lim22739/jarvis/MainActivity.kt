package com.lim22739.jarvis

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.BatteryManager
import android.os.Bundle
import android.provider.CalendarContract
import android.provider.ContactsContract
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast

import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var pendingAudioRequest: PermissionRequest? = null

    private val requestAudio =
        registerForActivityResult(
            ActivityResultContracts.RequestPermission()
        ) { granted: Boolean ->

            val request = pendingAudioRequest
            pendingAudioRequest = null

            if (granted && request != null) {
                request.grant(
                    arrayOf(
                        PermissionRequest.RESOURCE_AUDIO_CAPTURE
                    )
                )
            } else {
                request?.deny()
            }
        }

    private val requestContacts =
        registerForActivityResult(
            ActivityResultContracts.RequestPermission()
        ) { granted: Boolean ->

            if (granted) {
                showContacts()
            } else {
                toast("Izin kontak ditolak")
            }
        }

    private val requestCalendar =
        registerForActivityResult(
            ActivityResultContracts.RequestPermission()
        ) { granted: Boolean ->

            if (granted) {
                openCalendarApp()
            } else {
                toast("Izin kalender ditolak")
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
                request: WebResourceRequest
            ): Boolean {

                val uri = request.url

                if (
                    uri.scheme == "https" &&
                    uri.host == "lim22739.github.io"
                ) {
                    return false
                }

                toast("Halaman eksternal tidak diizinkan")
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {

            override fun onPermissionRequest(
                request: PermissionRequest
            ) {
                runOnUiThread {

                    val audio =
                        PermissionRequest.RESOURCE_AUDIO_CAPTURE

                    if (!request.resources.contains(audio)) {
                        request.deny()
                        return@runOnUiThread
                    }

                    if (
                        ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            Manifest.permission.RECORD_AUDIO
                        ) == PackageManager.PERMISSION_GRANTED
                    ) {
                        request.grant(arrayOf(audio))
                    } else {
                        pendingAudioRequest = request
                        requestAudio.launch(
                            Manifest.permission.RECORD_AUDIO
                        )
                    }
                }
            }
        }

        setContentView(webView)

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl(
                "https://lim22739.github.io/jarvis-assistant/"
            )
        }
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
                openAppInternal("com.whatsapp")
            }
        }

        @JavascriptInterface
        fun openYouTube() {
            runOnUiThread {
                openAppInternal("com.google.android.youtube")
            }
        }

        @JavascriptInterface
        fun openInstagram() {
            runOnUiThread {
                openAppInternal("com.instagram.android")
            }
        }

        @JavascriptInterface
        fun openChrome() {
            runOnUiThread {
                openAppInternal("com.android.chrome")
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
        fun openWifiSettings() {
            runOnUiThread {
                startActivity(
                    Intent(Settings.ACTION_WIFI_SETTINGS)
                )
            }
        }

        @JavascriptInterface
        fun openBluetoothSettings() {
            runOnUiThread {
                startActivity(
                    Intent(Settings.ACTION_BLUETOOTH_SETTINGS)
                )
            }
        }

        @JavascriptInterface
        fun openContacts() {
            runOnUiThread {

                if (
                    ContextCompat.checkSelfPermission(
                        this@MainActivity,
                        Manifest.permission.READ_CONTACTS
                    ) == PackageManager.PERMISSION_GRANTED
                ) {
                    showContacts()
                } else {
                    requestContacts.launch(
                        Manifest.permission.READ_CONTACTS
                    )
                }
            }
        }

        @JavascriptInterface
        fun openCalendar() {
            runOnUiThread {

                if (
                    ContextCompat.checkSelfPermission(
                        this@MainActivity,
                        Manifest.permission.READ_CALENDAR
                    ) == PackageManager.PERMISSION_GRANTED
                ) {
                    openCalendarApp()
                } else {
                    requestCalendar.launch(
                        Manifest.permission.READ_CALENDAR
                    )
                }
            }
        }

        @JavascriptInterface
        fun openApp(packageName: String) {
            runOnUiThread {
                openAppInternal(packageName)
            }
        }
    }

    private fun openAppInternal(packageName: String) {

        val allowedApps = setOf(
            "com.whatsapp",
            "com.google.android.youtube",
            "com.instagram.android",
            "com.android.chrome"
        )

        if (packageName !in allowedApps) {
            toast("Aplikasi tidak diizinkan")
            return
        }

        try {
            val intent =
                packageManager.getLaunchIntentForPackage(packageName)

            if (intent != null) {
                startActivity(intent)
            } else {
                toast("Aplikasi belum terpasang")
            }
        } catch (e: Exception) {
            toast("Tidak dapat membuka aplikasi")
        }
    }

    private fun showContacts() {
        try {
            val intent = Intent(
                Intent.ACTION_VIEW,
                ContactsContract.Contacts.CONTENT_URI
            )
            startActivity(intent)
        } catch (e: Exception) {
            toast("Kontak tidak dapat dibuka")
        }
    }

    private fun openCalendarApp() {
        try {
            val intent = Intent(
                Intent.ACTION_VIEW,
                CalendarContract.CONTENT_URI
            )
            startActivity(intent)
        } catch (e: Exception) {
            toast("Kalender tidak dapat dibuka")
        }
    }

    private fun toast(message: String) {
        Toast.makeText(
            this,
            message,
            Toast.LENGTH_SHORT
        ).show()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            pendingAudioRequest?.deny()
            pendingAudioRequest = null
            webView.removeJavascriptInterface("AndroidJarvis")
            webView.destroy()
        }

        super.onDestroy()
    }
}

