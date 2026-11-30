
package com.lim22739.jarvis

import android.app.Activity
import android.os.Bundle
import android.os.BatteryManager
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.graphics.Color
import android.view.Gravity
import android.widget.*

class MainActivity : Activity() {

    private lateinit var output: TextView
    private lateinit var input: EditText

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val layout = LinearLayout(this)
        layout.orientation = LinearLayout.VERTICAL
        layout.gravity = Gravity.CENTER
        layout.setPadding(28, 35, 28, 28)
        layout.setBackgroundColor(Color.rgb(5, 11, 24))

        val title = TextView(this)
        title.text = "J.A.R.V.I.S"
        title.textSize = 32f
        title.setTextColor(Color.CYAN)
        title.gravity = Gravity.CENTER

        val subtitle = TextView(this)
        subtitle.text = "PERSONAL ANDROID ASSISTANT"
        subtitle.textSize = 12f
        subtitle.setTextColor(Color.LTGRAY)
        subtitle.gravity = Gravity.CENTER

        output = TextView(this)
        output.text = "System online. JARVIS siap."
        output.textSize = 16f
        output.setTextColor(Color.WHITE)
        output.gravity = Gravity.CENTER
        output.setPadding(10, 50, 10, 50)

        input = EditText(this)
        input.hint = "Ketik perintah JARVIS"
        input.setTextColor(Color.WHITE)
        input.setHintTextColor(Color.GRAY)
        input.setSingleLine(true)

        val button = Button(this)
        button.text = "JALANKAN PERINTAH"

        button.setOnClickListener {
            val command = input.text.toString()
            executeCommand(command)
        }

        layout.addView(title)
        layout.addView(subtitle)
        layout.addView(output)
        layout.addView(input)
        layout.addView(button)

        setContentView(layout)
    }

    private fun executeCommand(raw: String) {
        val command = raw.lowercase().trim()

        when {
            command.contains("whatsapp") ||
            command == "buka wa" -> {
                openApp("com.whatsapp", "WhatsApp")
            }

            command.contains("youtube") -> {
                openApp(
                    "com.google.android.youtube",
                    "YouTube"
                )
            }

            command.contains("instagram") -> {
                openApp(
                    "com.instagram.android",
                    "Instagram"
                )
            }

            command.contains("kamera") -> {
                try {
                    val intent = Intent(
                        android.provider.MediaStore.ACTION_IMAGE_CAPTURE
                    )
                    startActivity(intent)
                    respond("Membuka kamera.")
                } catch (e: Exception) {
                    respond("Kamera tidak dapat dibuka.")
                }
            }

            command.contains("wifi") -> {
                startActivity(
                    Intent(Settings.ACTION_WIFI_SETTINGS)
                )
                respond("Membuka pengaturan Wi-Fi.")
            }

            command.contains("baterai") -> {
                val manager = getSystemService(
                    Context.BATTERY_SERVICE
                ) as BatteryManager

                val level = manager.getIntProperty(
                    BatteryManager.BATTERY_PROPERTY_CAPACITY
                )

                respond("Baterai perangkat $level persen.")
            }

            command.contains("pengaturan") -> {
                startActivity(
                    Intent(Settings.ACTION_SETTINGS)
                )
                respond("Membuka pengaturan perangkat.")
            }

            else -> {
                respond("Perintah belum tersedia.")
            }
        }
    }

    private fun openApp(packageName: String, name: String) {
        val intent = packageManager
            .getLaunchIntentForPackage(packageName)

        if (intent != null) {
            startActivity(intent)
            respond("Membuka $name.")
        } else {
            respond("$name tidak ditemukan.")
        }
    }

    private fun respond(message: String) {
        output.text = "JARVIS:\n$message"
    }
}
