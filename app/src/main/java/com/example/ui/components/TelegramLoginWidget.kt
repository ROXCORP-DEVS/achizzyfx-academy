package com.example.ui.components

import android.annotation.SuppressLint
import android.graphics.Color
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.example.data.firebase.TelegramAuthManager
import com.example.ui.theme.EagleGold
import com.example.ui.theme.ObsidianCanvas
import com.example.ui.theme.SpecularGold
import com.example.ui.theme.TextSecondaryInk
import org.json.JSONObject

data class TelegramUserData(
    val id: String,
    val firstName: String,
    val lastName: String?,
    val username: String?,
    val photoUrl: String?,
    val authDate: String,
    val hash: String
)

private fun openOutsideWebView(context: android.content.Context, url: String) {
    try {
        context.startActivity(
            android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
        )
    } catch (_: Exception) {
        // Nothing registered to view it. The WebView stays where it is rather than following.
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun TelegramLoginWidget(
    onAuthSuccess: (TelegramUserData) -> Unit,
    onAuthError: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    var isLoading by remember { mutableStateOf(true) }
    val botName = remember { TelegramAuthManager.getBotName() }

    val htmlContent = remember(botName) {
        """
        <!DOCTYPE html>
        <html>
        <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    background: transparent;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 56px;
                    overflow: hidden;
                }
                #tg_widget {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }
            </style>
        </head>
        <body>
            <div id="tg_widget">
                <script async src="https://telegram.org/js/telegram-widget.js?22"
                        data-telegram-login="$botName"
                        data-size="large"
                        data-onauth="onTelegramAuth(user)"
                        data-request-access="write">
                </script>
            </div>
            <script>
                function onTelegramAuth(user) {
                    Android.onTelegramAuth(JSON.stringify(user));
                }
            </script>
        </body>
        </html>
        """.trimIndent()
    }

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 56.dp),
        shape = RoundedCornerShape(14.dp),
        color = ObsidianCanvas,
        border = BorderStroke(1.dp, EagleGold.copy(alpha = 0.3f))
    ) {
        Box(
            modifier = Modifier.fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            AndroidView(
                factory = { context ->
                    WebView(context).apply {
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.allowContentAccess = true
                        settings.setSupportMultipleWindows(false)
                        settings.userAgentString = settings.userAgentString.replace("; wv", "")
                        setBackgroundColor(Color.TRANSPARENT)

                        addJavascriptInterface(object {
                            @JavascriptInterface
                            fun onTelegramAuth(userJson: String) {
                                try {
                                    val json = JSONObject(userJson)
                                    val userData = TelegramUserData(
                                        id = json.getString("id"),
                                        firstName = json.optString("first_name", "Trader"),
                                        lastName = json.optString("last_name", null),
                                        username = json.optString("username", null),
                                        photoUrl = json.optString("photo_url", null),
                                        authDate = json.getString("auth_date"),
                                        hash = json.getString("hash")
                                    )
                                    post { onAuthSuccess(userData) }
                                } catch (e: Exception) {
                                    post { onAuthError("Failed to parse Telegram response") }
                                }
                            }
                        }, "Android")

                        webViewClient = object : WebViewClient() {
                            override fun onPageFinished(view: WebView?, url: String?) {
                                isLoading = false
                            }

                            override fun shouldOverrideUrlLoading(
                                view: WebView?,
                                request: WebResourceRequest?
                            ): Boolean {
                                val urlString = request?.url?.toString() ?: return true
                                if (urlString.startsWith("tg://")) {
                                    openOutsideWebView(context, urlString)
                                    return true
                                }
                                // This page carries an addJavascriptInterface bridge. Anything that
                                // navigated away from Telegram's own hosts would run with that bridge
                                // still attached, so only the widget origins stay inside the WebView
                                // and everything else goes to a browser the user can actually look at.
                                val staysInside = urlString.startsWith("https://telegram.org/") ||
                                    urlString.startsWith("https://oauth.telegram.org/")
                                if (!staysInside) {
                                    openOutsideWebView(context, urlString)
                                    return true
                                }
                                return false
                            }
                        }

                        loadDataWithBaseURL(
                            "https://academy.achizzyfx.com",
                            htmlContent,
                            "text/html",
                            "UTF-8",
                            null
                        )
                    }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .testTag("telegram_login_widget")
            )

            if (isLoading) {
                CircularProgressIndicator(
                    modifier = Modifier.size(20.dp),
                    color = SpecularGold,
                    strokeWidth = 2.dp
                )
            }
        }
    }
}

@Composable
fun TelegramSignInButton(
    onClick: () -> Unit,
    isSigningIn: Boolean,
    modifier: Modifier = Modifier
) {
    Surface(
        onClick = onClick,
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 54.dp)
            .testTag("telegram_sign_in_button"),
        shape = RoundedCornerShape(14.dp),
        color = SpecularGold.copy(alpha = 0.12f),
        border = BorderStroke(1.5.dp, SpecularGold)
    ) {
        Box(
            modifier = Modifier.fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            if (isSigningIn) {
                CircularProgressIndicator(
                    modifier = Modifier.size(22.dp),
                    color = SpecularGold,
                    strokeWidth = 2.5.dp
                )
            } else {
                Text(
                    text = "Sign in with Telegram",
                    style = MaterialTheme.typography.titleMedium.copy(
                        fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                    ),
                    color = SpecularGold
                )
            }
        }
    }
}
