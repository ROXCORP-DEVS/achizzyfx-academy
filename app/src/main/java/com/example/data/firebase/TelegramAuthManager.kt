package com.example.data.firebase

import android.content.Context
import android.content.SharedPreferences
import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

// No Firestore document id is derived from this session. The rules only admit
// request.auth.uid, so a Telegram-shaped id could never read or write a document.
data class TelegramSession(
    val jwt: String,
    val telegramId: String,
    val displayName: String,
    val username: String?,
    val photoUrl: String?
)

object TelegramAuthManager {

    private const val PREFS_NAME = "achizzy_telegram_auth"
    private const val KEY_JWT = "jwt"
    private const val KEY_TELEGRAM_ID = "telegram_id"
    private const val KEY_DISPLAY_NAME = "display_name"
    private const val KEY_USERNAME = "username"
    private const val KEY_PHOTO_URL = "photo_url"

    private const val API_BASE = "https://academy.achizzyfx.com/api/v1"
    private const val BOT_NAME = "rox_auth_2_bot"

    fun getBotName(): String = BOT_NAME

    private fun getPrefs(context: Context): SharedPreferences {
        return context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    fun saveSession(context: Context, session: TelegramSession) {
        getPrefs(context).edit().apply {
            putString(KEY_JWT, session.jwt)
            putString(KEY_TELEGRAM_ID, session.telegramId)
            putString(KEY_DISPLAY_NAME, session.displayName)
            putString(KEY_USERNAME, session.username)
            putString(KEY_PHOTO_URL, session.photoUrl)
            apply()
        }
    }

    fun loadSession(context: Context): TelegramSession? {
        val prefs = getPrefs(context)
        val jwt = prefs.getString(KEY_JWT, null) ?: return null
        val telegramId = prefs.getString(KEY_TELEGRAM_ID, null) ?: return null
        val displayName = prefs.getString(KEY_DISPLAY_NAME, null) ?: return null
        return TelegramSession(
            jwt = jwt,
            telegramId = telegramId,
            displayName = displayName,
            username = prefs.getString(KEY_USERNAME, null),
            photoUrl = prefs.getString(KEY_PHOTO_URL, null)
        )
    }

    fun clearSession(context: Context) {
        getPrefs(context).edit().clear().apply()
    }

    fun hasSession(context: Context): Boolean {
        return loadSession(context) != null
    }

    suspend fun verifyTelegramAuth(
        context: Context,
        telegramId: String,
        firstName: String,
        lastName: String?,
        username: String?,
        photoUrl: String?,
        authDate: String,
        hash: String
    ): Result<TelegramSession> = withContext(Dispatchers.IO) {
        try {
            val url = URL("$API_BASE/auth/telegram")
            val connection = url.openConnection() as HttpURLConnection
            connection.requestMethod = "POST"
            connection.setRequestProperty("Content-Type", "application/json")
            connection.doOutput = true
            connection.connectTimeout = 15000
            connection.readTimeout = 15000

            val body = JSONObject().apply {
                put("id", telegramId)
                put("first_name", firstName)
                put("last_name", lastName ?: "")
                put("username", username ?: "")
                put("photo_url", photoUrl ?: "")
                put("auth_date", authDate)
                put("hash", hash)
            }

            OutputStreamWriter(connection.outputStream).use { it.write(body.toString()) }

            val responseCode = connection.responseCode
            val responseBody = if (responseCode in 200..299) {
                BufferedReader(InputStreamReader(connection.inputStream)).use { it.readText() }
            } else {
                val errorBody = BufferedReader(InputStreamReader(connection.errorStream)).use { it.readText() }
                Log.e("TelegramAuth", "API error $responseCode: $errorBody")
                return@withContext Result.failure(Exception("Authentication failed: $responseCode"))
            }

            connection.disconnect()

            val json = JSONObject(responseBody)
            val token = json.optString("token", "")
            if (token.isBlank()) {
                return@withContext Result.failure(Exception("No token returned from server"))
            }

            val displayName = buildString {
                append(firstName)
                if (!lastName.isNullOrBlank()) {
                    append(" ")
                    append(lastName)
                }
            }.ifBlank { username ?: "Trader" }

            val session = TelegramSession(
                jwt = token,
                telegramId = telegramId,
                displayName = displayName,
                username = username,
                photoUrl = photoUrl
            )

            saveSession(context, session)
            Result.success(session)
        } catch (e: Exception) {
            Log.e("TelegramAuth", "Verification failed", e)
            Result.failure(e)
        }
    }
}
