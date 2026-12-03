package com.ruby.tfthelper

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.File
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

private const val HOST = "app.local"
private const val DATA_URL = "https://raw.communitydragon.org/latest/cdragon/tft/vi_vn.json"

class MainActivity : Activity() {
    private lateinit var web: WebView
    private val dataFile by lazy { File(filesDir, "tft.json") }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.addJavascriptInterface(Bridge(), "Android")
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                if (request.url.host != HOST) return null
                val name = request.url.path.orEmpty().removePrefix("/")
                return try {
                    val stream: InputStream =
                        if (name == "tft.json") {
                            if (dataFile.exists()) dataFile.inputStream() else assets.open("tft.json")
                        } else assets.open("www/$name")
                    val type = when (name.substringAfterLast('.')) {
                        "html" -> "text/html"
                        "js" -> "text/javascript"
                        "css" -> "text/css"
                        else -> "application/json"
                    }
                    WebResourceResponse(type, "utf-8", stream)
                } catch (e: Exception) {
                    WebResourceResponse("text/plain", "utf-8", 404, "Not Found", emptyMap(), "".byteInputStream())
                }
            }
        }
        setContentView(web)
        web.loadUrl("https://$HOST/index.html")
    }

    // Nút Back của máy quay lại trang trước trong app
    @Suppress("DEPRECATION", "OVERRIDE_DEPRECATION")
    override fun onBackPressed() {
        if (web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    inner class Bridge {
        @JavascriptInterface
        fun update() {
            thread {
                val ok = try {
                    download()
                    true
                } catch (e: Exception) {
                    false
                }
                runOnUiThread { web.evaluateJavascript("onUpdated($ok)", null) }
            }
        }
    }

    private fun download() {
        val temp = File(filesDir, "tft.tmp")
        val connection = URL(DATA_URL).openConnection() as HttpURLConnection
        connection.connectTimeout = 15000
        connection.readTimeout = 30000
        try {
            check(connection.responseCode == 200)
            connection.inputStream.use { input -> temp.outputStream().use { input.copyTo(it) } }
        } finally {
            connection.disconnect()
        }
        check(temp.renameTo(dataFile))
    }
}
