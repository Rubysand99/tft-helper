package com.ruby.tfthelper

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

private const val HOST = "app.local"
private const val DDRAGON = "https://ddragon.leagueoflegends.com"

class MainActivity : Activity() {
    private lateinit var web: WebView
    private val dataFile by lazy { File(filesDir, "ddragon-v3.json") }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.addJavascriptInterface(Bridge(), "Android")
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                if (request.url.host != HOST) return null
                val name = request.url.path.orEmpty().removePrefix("/")
                return try {
                    val stream: InputStream =
                        if (name == "ddragon.json") {
                            if (dataFile.exists()) dataFile.inputStream() else assets.open("ddragon.json")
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

    // Ghép bốn file của phiên bản mới nhất thành một, giống tools/fetch.js
    private fun download() {
        val version = JSONArray(read("$DDRAGON/api/versions.json")).getString(0)
        val result = JSONObject().put("version", version)
        for (name in listOf("champion", "trait", "item", "augments")) {
            result.put(name, JSONObject(read("$DDRAGON/cdn/$version/data/vi_VN/tft-$name.json")))
        }
        // Tên tiếng Anh dùng để ghép dữ liệu bổ sung
        val english = JSONObject()
        for (name in listOf("champion", "trait", "item", "augments")) {
            english.put(name, JSONObject(read("$DDRAGON/cdn/$version/data/en_US/tft-$name.json")))
        }
        result.put("en", english)
        val temp = File(filesDir, "ddragon.tmp")
        temp.writeText(result.toString())
        check(temp.renameTo(dataFile))
    }

    private fun read(url: String): String {
        val connection = URL(url).openConnection() as HttpURLConnection
        connection.connectTimeout = 15000
        connection.readTimeout = 30000
        try {
            check(connection.responseCode == 200)
            return connection.inputStream.bufferedReader().use { it.readText() }
        } finally {
            connection.disconnect()
        }
    }
}
