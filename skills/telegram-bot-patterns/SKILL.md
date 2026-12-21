---
name: telegram-bot-patterns
description: Build production Telegram bots with python-telegram-bot v22 and node-telegram-bot-api for trading signal delivery, Mini App integration, webhook architectures, and user authorization. Covers both Python and Node.js implementations with trading-specific patterns for signal formatting, price alerts, and IB verification flows.
---

# Telegram Bot Development Patterns

Production-grade patterns for building Telegram bots in both Python (python-telegram-bot v22) and Node.js (node-telegram-bot-api), tailored for trading signal businesses.

## Table of Contents

1. [Python Implementation (python-telegram-bot v22)](#python-implementation)
2. [Node.js Implementation (node-telegram-bot-api)](#nodejs-implementation)
3. [Telegram Mini App Patterns](#telegram-mini-app-patterns)
4. [Trading-Specific Patterns](#trading-specific-patterns)
5. [Security Patterns](#security-patterns)

---

## Python Implementation

### Application Builder Pattern

```python
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    CallbackQueryHandler,
    MessageHandler,
    ConversationHandler,
    filters,
)

def build_application() -> Application:
    """Centralized application factory with all handlers registered."""
    app = (
        ApplicationBuilder()
        .token(settings.BOT_TOKEN)
        .job_queue(JobQueue())
        .concurrent_updates(True)
        .persistence(PicklePersistence(filepath="bot_state.pkl"))
        .build()
    )

    # Core commands
    app.add_handler(CommandHandler("start", start_command))
    app.add_handler(CommandHandler("help", help_command))
    app.add_handler(CommandHandler("signals", signals_command))
    app.add_handler(CommandHandler("settings", settings_command))

    # Callback queries (inline button presses)
    app.add_handler(CallbackQueryHandler(button_router))

    # Conversation handler for multi-step flows
    app.add_handler(ib_verification_conversation())

    # Fallback message handler
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, text_handler))

    # Error handler
    app.add_error_handler(error_handler)

    return app
```

### Handler Hierarchy

```python
from telegram import Update
from telegram.ext import ContextTypes

# --- Command Handlers ---
async def start_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Entry point. Parse deep-link parameters from /start <payload>."""
    args = context.args  # list of strings after /start
    user = update.effective_user

    if args and args[0].startswith("ib_"):
        # Deep-link from IB referral
        context.user_data["ib_ref"] = args[0]
        await update.message.reply_text(
            "Welcome! You've been referred. Let's verify your account.",
            reply_markup=get_welcome_keyboard(),
        )
    else:
        await update.message.reply_text(
            WELCOME_MESSAGE,
            parse_mode="HTML",
            reply_markup=get_main_menu_keyboard(),
        )

# --- Callback Query Handler (Router) ---
async def button_router(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Central dispatcher for all inline keyboard callbacks."""
    query = update.callback_query
    await query.answer()  # Acknowledge to stop loading spinner

    data = query.data  # e.g. "menu:signals", "signal:EURUSD", "settings:alerts"

    if data.startswith("menu:"):
        await handle_menu_navigation(query, context, data.split(":")[1])
    elif data.startswith("signal:"):
        await handle_signal_detail(query, context, data.split(":")[1])
    elif data.startswith("settings:"):
        await handle_settings(query, context, data.split(":")[1])
    elif data.startswith("alert:"):
        await handle_price_alert_action(query, context, data)
    else:
        await query.edit_message_text("Unknown option. Use /help for commands.")

# --- Message Handler ---
async def text_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle free-text messages (e.g. pair lookup, journal notes)."""
    text = update.message.text.strip().upper()

    # Check if it looks like a forex pair
    if is_forex_pair(text):
        quote = await get_latest_quote(text)
        await update.message.reply_text(format_quote(quote), parse_mode="HTML")
    else:
        await update.message.reply_text(
            "Send a valid pair (e.g. EURUSD) or use /help for commands."
        )
```

### JobQueue for Scheduled Signals and Price Alerts

```python
from telegram.ext import JobQueue
from datetime import time, timedelta
import pytz

async def setup_scheduled_jobs(app: Application):
    """Register recurring and one-shot jobs after application starts."""
    jq = app.job_queue

    # Recurring: daily market open briefing at 8:00 AM UTC
    jq.run_daily(
        send_market_briefing,
        time=time(hour=8, minute=0, tzinfo=pytz.UTC),
        days=(0, 1, 2, 3, 4),  # Mon-Fri
        name="daily_briefing",
    )

    # Recurring: check price alerts every 30 seconds
    jq.run_repeating(
        check_price_alerts,
        interval=30,
        first=10,
        name="price_alert_checker",
    )

    # One-shot: signal delivery after analysis completes
    jq.run_once(
        deliver_signal,
        when=timedelta(seconds=5),
        data={"signal_id": "SIG-2024-001"},
        name="signal_delivery_SIG-2024-001",
    )

async def send_market_briefing(context: ContextTypes.DEFAULT_TYPE):
    """Send daily market briefing to all subscribed users."""
    subscribers = await get_subscribed_users()
    briefing = await generate_market_briefing()

    for user_id in subscribers:
        try:
            await context.bot.send_message(
                chat_id=user_id,
                text=briefing,
                parse_mode="HTML",
                disable_web_page_preview=True,
            )
        except Exception as e:
            logger.warning(f"Failed to send briefing to {user_id}: {e}")

async def check_price_alerts(context: ContextTypes.DEFAULT_TYPE):
    """Poll price feeds and trigger alerts when thresholds are hit."""
    active_alerts = await get_active_price_alerts()
    for alert in active_alerts:
        current_price = await get_current_price(alert["pair"])
        if alert_triggered(alert, current_price):
            await notify_price_alert(context, alert, current_price)
            await mark_alert_triggered(alert["id"])
```

### Webhook Mode with Flask Integration

```python
from flask import Flask, request
from telegram.ext import Application
import logging

logger = logging.getLogger(__name__)

def create_webhook_app(application: Application, flask_app: Flask) -> Flask:
    """Wire python-telegram-bot into a Flask app for webhook mode."""

    @flask_app.post(f"/webhook/{settings.BOT_TOKEN}")
    async def telegram_webhook():
        """Receive Telegram updates via webhook."""
        update = Update.de_json(request.get_json(), application.bot)
        await application.process_update(update)
        return "OK"

    @flask_app.get("/health")
    def health_check():
        return {"status": "ok", "bot": application.bot.username}

    return flask_app

async def setup_webhook(application: Application):
    """Register webhook URL with Telegram on startup."""
    webhook_url = f"{settings.WEBHOOK_DOMAIN}/webhook/{settings.BOT_TOKEN}"
    await application.bot.set_webhook(
        url=webhook_url,
        allowed_updates=["message", "callback_query", "edited_message"],
        secret_token=settings.WEBHOOK_SECRET,
    )
    logger.info(f"Webhook set to {webhook_url}")

async def graceful_shutdown(application: Application):
    """Clean up webhook and resources on shutdown."""
    await application.bot.delete_webhook(drop_pending_updates=False)
    await application.shutdown()
    logger.info("Bot shutdown complete")
```

### Inline Keyboards and Callback Data

```python
from telegram import InlineKeyboardButton, InlineKeyboardMarkup

def get_main_menu_keyboard() -> InlineKeyboardMarkup:
    """Main menu with inline keyboard."""
    keyboard = [
        [
            InlineKeyboardButton("Live Signals", callback_data="menu:signals"),
            InlineKeyboardButton("My Alerts", callback_data="menu:alerts"),
        ],
        [
            InlineKeyboardButton("VIP Plans", callback_data="menu:vip"),
            InlineKeyboardButton("Trade Journal", callback_data="menu:journal"),
        ],
        [
            InlineKeyboardButton("Settings", callback_data="menu:settings"),
            InlineKeyboardButton("Help", callback_data="menu:help"),
        ],
    ]
    return InlineKeyboardMarkup(keyboard)

def get_signal_action_keyboard(signal_id: str) -> InlineKeyboardMarkup:
    """Action buttons for a specific signal."""
    keyboard = [
        [
            InlineKeyboardButton("Set Alert", callback_data=f"alert:set:{signal_id}"),
            InlineKeyboardButton("Track Trade", callback_data=f"journal:new:{signal_id}"),
        ],
        [
            InlineKeyboardButton("Close Signal", callback_data=f"signal:close:{signal_id}"),
        ],
    ]
    return InlineKeyboardMarkup(keyboard)

# Callback data size limit: 1-64 bytes. Use compact encoding for complex state.
def encode_callback_data(action: str, **params) -> str:
    """Encode callback data within Telegram's 64-byte limit."""
    # Format: action:param1:param2 (keep short!)
    parts = [action] + [str(v) for v in params.values()]
    data = ":".join(parts)
    if len(data.encode("utf-8")) > 64:
        raise ValueError(f"Callback data too long: {len(data)} bytes")
    return data
```

### ConversationHandler for Multi-Step Flows

```python
from telegram.ext import ConversationHandler, MessageHandler, filters

# Conversation states
SELECTING_PAIR, ENTERING_PRICE, CONFIRMING_ALERT, TYPING_NOTE = range(4)

def ib_verification_conversation() -> ConversationHandler:
    """Multi-step IB (Introducing Broker) verification flow."""
    return ConversationHandler(
        entry_points=[CallbackQueryHandler(start_ib_verify, pattern=r"^ib:verify$")],
        states={
            SELECTING_PAIR: [
                MessageHandler(filters.TEXT & ~filters.COMMAND, handle_pair_selection),
            ],
            ENTERING_PRICE: [
                MessageHandler(filters.TEXT & ~filters.COMMAND, handle_price_entry),
            ],
            CONFIRMING_ALERT: [
                CallbackQueryHandler(confirm_alert, pattern=r"^alert:confirm$"),
                CallbackQueryHandler(cancel_alert, pattern=r"^alert:cancel$"),
            ],
        },
        fallbacks=[
            CommandHandler("cancel", cancel_conversation),
            CommandHandler("start", cancel_conversation),  # Reset on /start
        ],
        name="ib_verification",
        persistent=True,  # Survive bot restarts
    )

async def start_ib_verify(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()
    await query.edit_message_text(
        "Please enter your broker account number to begin verification:"
    )
    return SELECTING_PAIR

async def cancel_conversation(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.effective_message.reply_text("Operation cancelled. Use /help to start over.")
    return ConversationHandler.END
```

### File Sending (Documents, Photos for Signal Cards)

```python
from telegram import InputMediaPhoto, Document

async def send_signal_card(update_or_chat_id, context, signal: dict):
    """Send a formatted signal card image with caption."""
    card_image = await generate_signal_card_image(signal)
    caption = format_signal_caption(signal)

    chat_id = (
        update_or_chat_id
        if isinstance(update_or_chat_id, int)
        else update_or_chat_id.effective_chat.id
    )

    await context.bot.send_photo(
        chat_id=chat_id,
        photo=card_image,  # BytesIO or file path
        caption=caption,
        parse_mode="HTML",
        reply_markup=get_signal_action_keyboard(signal["id"]),
    )

async def send_trade_journal_pdf(update: Update, context: ContextTypes.DEFAULT_TYPE, trades: list):
    """Generate and send a trade journal as PDF document."""
    pdf_buffer = await generate_journal_pdf(trades)

    await update.effective_chat.send_document(
        document=pdf_buffer,
        filename=f"trade_journal_{datetime.now():%Y%m}.pdf",
        caption="Your monthly trade journal",
    )

async def broadcast_signal_to_channels(context: ContextTypes.DEFAULT_TYPE, signal: dict):
    """Send signal to multiple channels (free + VIP)."""
    card_image = await generate_signal_card_image(signal)

    # Free channel - basic info
    await context.bot.send_photo(
        chat_id=settings.FREE_CHANNEL_ID,
        photo=card_image,
        caption=format_free_signal_caption(signal),
        parse_mode="HTML",
    )

    # VIP channel - full details with TP levels
    await context.bot.send_photo(
        chat_id=settings.VIP_CHANNEL_ID,
        photo=card_image,
        caption=format_vip_signal_caption(signal),
        parse_mode="HTML",
        reply_markup=get_signal_action_keyboard(signal["id"]),
    )
```

### Error Handling and Graceful Shutdown

```python
import asyncio
import signal as os_signal
import logging

logger = logging.getLogger(__name__)

async def error_handler(update: object, context: ContextTypes.DEFAULT_TYPE):
    """Global error handler for all uncaught exceptions."""
    logger.error(f"Exception while handling update {update}:", exc_info=context.error)

    # Notify user if possible
    if isinstance(update, Update) and update.effective_message:
        await update.effective_message.reply_text(
            "Something went wrong. Please try again or contact support."
        )

    # Rate limit / flood errors
    if "TooManyRequests" in str(context.error):
        logger.warning("Hit Telegram rate limit. Backing off.")
        await asyncio.sleep(5)

def setup_graceful_shutdown(application: Application):
    """Handle SIGTERM/SIGINT for clean shutdown."""
    loop = asyncio.get_event_loop()

    def _shutdown_handler(sig):
        logger.info(f"Received {sig}. Shutting down gracefully...")
        loop.create_task(graceful_shutdown(application))

    for sig in (os_signal.SIGTERM, os_signal.SIGINT):
        loop.add_signal_handler(sig, _shutdown_handler, sig)

async def main():
    """Application entry point with full lifecycle management."""
    application = build_application()

    await application.initialize()
    await setup_webhook(application)
    await setup_scheduled_jobs(application)
    setup_graceful_shutdown(application)

    flask_app = create_webhook_app(application, Flask(__name__))

    async with application:
        await application.start()
        # Run Flask in a thread or use waitress for production
        flask_app.run(host="0.0.0.0", port=settings.PORT)
```

---

## Node.js Implementation

### Webhook Registration and Verification

```javascript
const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const crypto = require('crypto');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

// Create bot instance (no polling - webhook mode)
const bot = new TelegramBot(BOT_TOKEN);

// Register webhook with Telegram
async function registerWebhook() {
  const webhookUrl = `${process.env.WEBHOOK_DOMAIN}/webhook/telegram`;
  await bot.setWebHook(webhookUrl, {
    secret_token: WEBHOOK_SECRET,
    allowed_updates: ['message', 'callback_query', 'edited_message'],
  });
  console.log(`Webhook registered: ${webhookUrl}`);
}

// Express 5 server with webhook endpoint
const app = express();
app.use(express.json());

app.post('/webhook/telegram', (req, res) => {
  // Verify webhook secret
  const secret = req.headers['x-telegram-bot-api-secret-token'];
  if (secret !== WEBHOOK_SECRET) {
    return res.status(403).json({ error: 'Invalid secret' });
  }

  // Process the update asynchronously
  processUpdate(req.body).catch(err => {
    console.error('Update processing failed:', err);
  });

  // Respond immediately (Telegram expects 200 within 60s)
  res.sendStatus(200);
});

async function processUpdate(update) {
  if (update.message) {
    await handleMessage(update.message);
  } else if (update.callback_query) {
    await handleCallbackQuery(update.callback_query);
  }
}
```

### Inline Keyboard Markup

```javascript
// Main menu keyboard
function getMainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: 'Live Signals', callback_data: 'menu:signals' },
        { text: 'My Alerts', callback_data: 'menu:alerts' },
      ],
      [
        { text: 'VIP Plans', callback_data: 'menu:vip' },
        { text: 'Trade Journal', callback_data: 'menu:journal' },
      ],
      [
        { text: 'Settings', callback_data: 'menu:settings' },
        { text: 'Help', callback_data: 'menu:help' },
      ],
    ],
  };
}

// Signal action keyboard
function getSignalActionKeyboard(signalId) {
  return {
    inline_keyboard: [
      [
        { text: 'Set Alert', callback_data: `alert:set:${signalId}` },
        { text: 'Track Trade', callback_data: `journal:new:${signalId}` },
      ],
      [
        { text: 'Close Signal', callback_data: `signal:close:${signalId}` },
      ],
    ],
  };
}

// Web App button (opens Mini App)
function getWebAppKeyboard(webAppUrl) {
  return {
    inline_keyboard: [
      [
        {
          text: 'Open Dashboard',
          web_app: { url: webAppUrl },
        },
      ],
    ],
  };
}
```

### Callback Query Routing

```javascript
async function handleCallbackQuery(callbackQuery) {
  const { id: queryId, data, message, from } = callbackQuery;

  // Always answer the callback to stop the loading spinner
  await bot.answerCallbackQuery(queryId);

  // Route based on callback data prefix
  const [prefix, ...rest] = data.split(':');
  const payload = rest.join(':');

  switch (prefix) {
    case 'menu':
      await handleMenuNavigation(queryId, message, from, payload);
      break;
    case 'signal':
      await handleSignalAction(queryId, message, from, payload);
      break;
    case 'alert':
      await handleAlertAction(queryId, message, from, payload);
      break;
    case 'settings':
      await handleSettingsAction(queryId, message, from, payload);
      break;
    case 'ib':
      await handleIBAction(queryId, message, from, payload);
      break;
    default:
      await bot.editMessageText('Unknown option. Use /help for commands.', {
        chat_id: message.chat.id,
        message_id: message.message_id,
      });
  }
}

async function handleMenuNavigation(queryId, message, user, section) {
  switch (section) {
    case 'signals':
      const signals = await getActiveSignals();
      await bot.editMessageText(formatSignalsList(signals), {
        chat_id: message.chat.id,
        message_id: message.message_id,
        parse_mode: 'HTML',
        reply_markup: getSignalsKeyboard(signals),
      });
      break;
    case 'vip':
      await bot.editMessageText(getVIPPlansMessage(), {
        chat_id: message.chat.id,
        message_id: message.message_id,
        parse_mode: 'HTML',
        reply_markup: getVIPPlansKeyboard(),
      });
      break;
    // ... other sections
  }
}
```

### Message Templates

```javascript
// Welcome message
function getWelcomeMessage(user) {
  return `
<b>Welcome to AegisBot, ${escapeHtml(user.first_name)}!</b>

I deliver real-time trading signals, price alerts, and market analysis.

<b>Quick Start:</b>
- /signals - View active trading signals
- /alerts - Set price alerts
- /journal - Access your trade journal
- /vip - View VIP subscription plans

Tap a button below to get started:`;
}

// Services message
function getServicesMessage() {
  return `
<b>AegisBot Services</b>

<b>Free Tier:</b>
- 3 signals per day
- Basic market analysis
- Community access

<b>VIP Tier:</b>
- Unlimited signals
- Real-time price alerts
- Trade journal & analytics
- Priority support
- Mini App dashboard

Upgrade to VIP for the full experience:`;
}

// VIP plans message
function getVIPPlansMessage() {
  return `
<b>VIP Subscription Plans</b>

<b>Monthly</b> - $49/mo
- All features included
- Cancel anytime

<b>Quarterly</b> - $119/3mo (Save 18%)
- Best value for active traders

<b>Annual</b> - $399/yr (Save 32%)
- Maximum savings

All plans include full access to signals, alerts, journal, and the Mini App dashboard.`;
}

// Help message
function getHelpMessage() {
  return `
<b>AegisBot Help</b>

<b>Commands:</b>
/start - Start the bot / Return to main menu
/signals - View active signals
/alerts - Manage price alerts
/journal - Trade journal
/settings - Bot settings
/help - Show this message

<b>Need more help?</b>
Contact support: @AegisBotSupport`;
}

// Utility: escape HTML special characters for Telegram parse_mode="HTML"
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
  return String(text).replace(/[&<>]/g, c => map[c]);
}
```

### Mini App (WebApp) Integration

```javascript
// Send message with Mini App launch button
async function sendMiniAppLink(chatId) {
  const webAppUrl = `${process.env.APP_DOMAIN}/mini-app`;

  await bot.sendMessage(chatId, 'Open your trading dashboard:', {
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Open Dashboard', web_app: { url: webAppUrl } }],
      ],
    },
  });
}

// Handle data sent from Mini App via Telegram.WebApp.sendData()
async function handleWebAppData(message) {
  const webAppData = message.web_app_data;
  if (!webAppData) return;

  try {
    const data = JSON.parse(webAppData.data);

    switch (data.action) {
      case 'set_alert':
        await createPriceAlert(message.from.id, data);
        await bot.sendMessage(message.chat.id, 'Price alert set successfully!');
        break;
      case 'close_trade':
        await closeTrade(message.from.id, data.tradeId);
        await bot.sendMessage(message.chat.id, 'Trade closed.');
        break;
      case 'login_result':
        await handleLoginResult(message.from.id, data);
        break;
    }
  } catch (err) {
    console.error('Failed to process WebApp data:', err);
  }
}
```

### Login Handshake (Browser to Telegram)

```javascript
// Generate a one-time login token for browser-to-Telegram auth
function generateLoginToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiry = Date.now() + 5 * 60 * 1000; // 5 minutes

  // Store token -> userId mapping
  loginTokenStore.set(token, { userId, expiry });

  // Cleanup expired tokens
  setTimeout(() => loginTokenStore.delete(token), 5 * 60 * 1000);

  return token;
}

// Mini App sends login token back via sendData
async function handleLoginResult(telegramUserId, data) {
  const { token, browserSessionId } = data;

  const stored = loginTokenStore.get(token);
  if (!stored || stored.userId !== telegramUserId || stored.expiry < Date.now()) {
    return { success: false, error: 'Invalid or expired token' };
  }

  // Link browser session to Telegram user
  await linkSession(browserSessionId, telegramUserId);
  loginTokenStore.delete(token);

  return { success: true };
}
```

### Signal Card Image Generation with Sharp

```javascript
const sharp = require('sharp');

async function generateSignalCard(signal) {
  const width = 800;
  const height = 500;

  // Determine colors based on direction
  const isBuy = signal.direction.toUpperCase() === 'BUY';
  const accentColor = isBuy ? '#00C853' : '#FF1744';
  const bgColor = '#1A1A2E';
  const textColor = '#EAEAEA';

  // Build SVG overlay for text rendering
  const svgOverlay = `
    <svg width="${width}" height="${height}">
      <style>
        .title { font: bold 28px 'Arial'; fill: ${textColor}; }
        .pair { font: bold 42px 'Arial'; fill: ${accentColor}; }
        .direction { font: bold 36px 'Arial'; fill: ${accentColor}; }
        .label { font: 18px 'Arial'; fill: #888; }
        .value { font: bold 22px 'Arial'; fill: ${textColor}; }
        .sl { font: bold 22px 'Arial'; fill: #FF1744; }
        .tp { font: bold 22px 'Arial'; fill: #00C853; }
      </style>

      <!-- Header -->
      <text x="40" y="50" class="title">AEGIS SIGNAL</text>
      <text x="40" y="110" class="pair">${signal.pair}</text>
      <text x="${width - 40}" y="110" class="direction" text-anchor="end">${signal.direction}</text>

      <!-- Divider -->
      <line x1="40" y1="130" x2="${width - 40}" y2="130" stroke="${accentColor}" stroke-width="2"/>

      <!-- Entry -->
      <text x="40" y="180" class="label">ENTRY</text>
      <text x="40" y="210" class="value">${signal.entry}</text>

      <!-- Stop Loss -->
      <text x="40" y="270" class="label">STOP LOSS</text>
      <text x="40" y="300" class="sl">${signal.stopLoss}</text>

      <!-- Take Profits -->
      <text x="400" y="180" class="label">TAKE PROFITS</text>
      ${signal.takeProfits.map((tp, i) => `
        <text x="400" y="${210 + i * 35}" class="tp">TP${i + 1}: ${tp}</text>
      `).join('')}

      <!-- Footer -->
      <text x="40" y="${height - 30}" class="label">${new Date().toISOString().split('T')[0]} | AegisBot</text>
    </svg>
  `;

  const imageBuffer = await sharp({
    create: { width, height, channels: 3, background: bgColor },
  })
    .composite([{ input: Buffer.from(svgOverlay), top: 0, left: 0 }])
    .png()
    .toBuffer();

  return imageBuffer;
}

// Send signal card to chat
async function sendSignalCard(chatId, signal) {
  const imageBuffer = await generateSignalCard(signal);

  await bot.sendPhoto(chatId, imageBuffer, {
    caption: formatSignalCaption(signal),
    parse_mode: 'HTML',
    reply_markup: getSignalActionKeyboard(signal.id),
  });
}
```

---

## Telegram Mini App Patterns

### initData Validation (HMAC-SHA256)

```javascript
const crypto = require('crypto');

/**
 * Validate Telegram Mini App initData.
 * Must be called on every request from the Mini App to prevent spoofing.
 *
 * @param {string} initData - Raw initData string from Telegram.WebApp.initData
 * @param {string} botToken - Bot token used for HMAC secret
 * @returns {object|null} Parsed user data or null if invalid
 */
function validateInitData(initData, botToken) {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;

  // Remove hash from params, sort remaining, build data-check-string
  params.delete('hash');
  const sortedKeys = [...params.keys()].sort();
  const dataCheckString = sortedKeys
    .map(key => `${key}=${params.get(key)}`)
    .join('\n');

  // HMAC-SHA256: secret = HMAC-SHA256("WebAppData", botToken)
  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  const computedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  if (computedHash !== hash) return null;

  // Check auth_date is not too old (prevent replay attacks)
  const authDate = parseInt(params.get('auth_date'), 10);
  if (Date.now() / 1000 - authDate > 86400) return null; // 24h max

  // Parse user data
  const user = params.get('user');
  return user ? JSON.parse(user) : null;
}

// Express middleware for Mini App API routes
function telegramAuthMiddleware(req, res, next) {
  const initData = req.headers['x-telegram-init-data'];
  if (!initData) {
    return res.status(401).json({ error: 'Missing Telegram auth' });
  }

  const user = validateInitData(initData, process.env.TELEGRAM_BOT_TOKEN);
  if (!user) {
    return res.status(403).json({ error: 'Invalid Telegram auth' });
  }

  req.telegramUser = user;
  req.telegramUserId = user.id;
  next();
}
```

### WebAppData Handling

```javascript
// In the Mini App frontend (JavaScript)
// Telegram.WebApp is available as window.Telegram.WebApp

const tg = window.Telegram.WebApp;

// Ready signal
tg.ready();
tg.expand(); // Expand to full height

// Send data back to bot
function sendToBot(action, payload) {
  tg.sendData(JSON.stringify({ action, ...payload }));
}

// Example: set a price alert from the Mini App
function setAlertFromApp(pair, targetPrice, direction) {
  sendToBot('set_alert', { pair, targetPrice, direction });
}

// Show popup confirmation
function showConfirmation(message) {
  tg.showPopup({
    title: 'Confirm',
    message,
    buttons: [
      { id: 'confirm', type: 'default', text: 'Confirm' },
      { id: 'cancel', type: 'cancel', text: 'Cancel' },
    ],
    callback: (buttonId) => {
      if (buttonId === 'confirm') {
        // proceed
      }
    },
  });
}

// showAlert for simple messages
function showError(message) {
  tg.showAlert(message);
}
```

### Theme Integration (Dark Mode)

```javascript
// Access Telegram theme parameters
const theme = tg.themeParams;

// Apply theme to your Mini App
function applyTelegramTheme() {
  const root = document.documentElement;

  root.style.setProperty('--tg-bg-color', tg.backgroundColor || '#1a1a2e');
  root.style.setProperty('--tg-text-color', tg.textColor || '#eaeaea');
  root.style.setProperty('--tg-hint-color', tg.hintColor || '#888888');
  root.style.setProperty('--tg-link-color', tg.linkColor || '#6c9ef0');
  root.style.setProperty('--tg-button-color', tg.buttonColor || '#3390ec');
  root.style.setProperty('--tg-button-text-color', tg.buttonTextColor || '#ffffff');
  root.style.setProperty('--tg-secondary-bg-color', tg.secondaryBackgroundColor || '#16213e');

  // Add theme class for CSS selectors
  document.body.classList.add('telegram-theme');
}

// Listen for theme changes
tg.onEvent('themeChanged', () => {
  applyTelegramTheme();
});

// CSS variables usage
/*
:root {
  --tg-bg-color: #1a1a2e;
  --tg-text-color: #eaeaea;
}

body.telegram-theme {
  background-color: var(--tg-bg-color);
  color: var(--tg-text-color);
}
*/
```

### MainButton, BackButton

```javascript
// MainButton (bottom action button)
function configureMainButton(text, onClick) {
  tg.MainButton.setText(text);
  tg.MainButton.show();
  tg.MainButton.enable();

  // Remove previous listener to avoid duplicates
  tg.MainButton.offClick(onClick);
  tg.MainButton.onClick(onClick);
}

function hideMainButton() {
  tg.MainButton.hide();
}

// Show loading state on MainButton
function setMainButtonLoading(text) {
  tg.MainButton.showProgress(text);
}

// BackButton (top-left back arrow)
function configureBackButton(onClick) {
  tg.BackButton.show();
  tg.BackButton.offClick(onClick);
  tg.BackButton.onClick(onClick);
}

function hideBackButton() {
  tg.BackButton.hide();
}

// Navigation pattern: show/hide buttons per screen
function navigateToScreen(screenName) {
  switch (screenName) {
    case 'main':
      hideBackButton();
      configureMainButton('Open Dashboard', openDashboard);
      break;
    case 'detail':
      configureBackButton(() => navigateToScreen('main'));
      configureMainButton('Set Alert', openAlertForm);
      break;
    case 'form':
      configureBackButton(() => navigateToScreen('detail'));
      configureMainButton('Submit', submitForm);
      break;
  }
}
```

### Haptic Feedback

```javascript
// Haptic feedback for user interactions
const haptic = tg.HapticFeedback;

// Impact feedback (button press, card tap)
function hapticImpact(style = 'medium') {
  // style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'
  haptic.impactOccurred(style);
}

// Notification feedback (success, error, warning)
function hapticNotification(type) {
  // type: 'error' | 'success' | 'warning'
  haptic.notificationOccurred(type);
}

// Selection feedback (scrolling through options)
function hapticSelectionStart() {
  haptic.selectionChanged();
}

// Usage in Mini App
document.querySelector('.signal-card').addEventListener('click', () => {
  hapticImpact('light');
  openSignalDetail();
});

document.querySelector('.submit-btn').addEventListener('click', () => {
  hapticImpact('heavy');
  hapticNotification('success');
});
```

---

## Trading-Specific Patterns

### Signal Message Formatting

```python
# Python signal formatter
def format_signal_message(signal: dict) -> str:
    """Format a trading signal for Telegram (HTML parse_mode)."""
    direction_emoji = "\U0001F7E2" if signal["direction"] == "BUY" else "\U0001F534"  # green/red circle
    pair = signal["pair"]
    entry = signal["entry"]
    sl = signal["stop_loss"]
    tps = signal["take_profits"]

    tp_lines = "\n".join(
        f"  TP{i+1}: <code>{tp}</code>" for i, tp in enumerate(tps)
    )

    return f"""
{direction_emoji} <b>NEW SIGNAL: {pair}</b> {direction_emoji}

<b>Direction:</b> {signal['direction']}
<b>Entry:</b> <code>{entry}</code>
<b>Stop Loss:</b> <code>{sl}</code>

<b>Take Profits:</b>
{tp_lines}

<b>Risk/Reward:</b> {signal.get('rr_ratio', 'N/A')}
<b>Timeframe:</b> {signal.get('timeframe', 'N/A')}
<b>Analysis:</b> {signal.get('analysis', 'See chart below')}

<i>Set your position size according to your risk management rules.</i>
""".strip()
```

```javascript
// Node.js signal formatter
function formatSignalMessage(signal) {
  const dirEmoji = signal.direction === 'BUY' ? '\u{1F7E2}' : '\u{1F534}';
  const tpLines = signal.takeProfits
    .map((tp, i) => `  TP${i + 1}: <code>${tp}</code>`)
    .join('\n');

  return `
${dirEmoji} <b>NEW SIGNAL: ${signal.pair}</b> ${dirEmoji}

<b>Direction:</b> ${signal.direction}
<b>Entry:</b> <code>${signal.entry}</code>
<b>Stop Loss:</b> <code>${signal.stopLoss}</code>

<b>Take Profits:</b>
${tpLines}

<b>Risk/Reward:</b> ${signal.rrRatio || 'N/A'}
<b>Timeframe:</b> ${signal.timeframe || 'N/A'}
<b>Analysis:</b> ${signal.analysis || 'See chart below'}

<i>Set your position size according to your risk management rules.</i>
`.trim();
}
```

### Price Alert Notifications

```python
# Python price alert system
class PriceAlertManager:
    def __init__(self, bot, job_queue):
        self.bot = bot
        self.job_queue = job_queue
        self.active_alerts: dict[int, list[PriceAlert]] = {}

    async def create_alert(self, user_id: int, pair: str, target_price: float,
                           direction: str, notify_once: bool = True):
        """Create a new price alert for a user."""
        alert = PriceAlert(
            user_id=user_id,
            pair=pair.upper(),
            target_price=target_price,
            direction=direction,  # "above" or "below"
            notify_once=notify_once,
        )

        if user_id not in self.active_alerts:
            self.active_alerts[user_id] = []
        self.active_alerts[user_id].append(alert)

        return alert

    async def check_alerts(self, context: ContextTypes.DEFAULT_TYPE):
        """Called by JobQueue every 30 seconds."""
        for user_id, alerts in self.active_alerts.items():
            triggered = []
            for alert in alerts:
                price = await get_current_price(alert.pair)
                if self._is_triggered(alert, price):
                    await self._send_alert_notification(user_id, alert, price)
                    triggered.append(alert)

            # Remove triggered one-shot alerts
            if triggered:
                self.active_alerts[user_id] = [
                    a for a in alerts if a not in triggered
                ]

    def _is_triggered(self, alert, current_price):
        if alert.direction == "above":
            return current_price >= alert.target_price
        return current_price <= alert.target_price

    async def _send_alert_notification(self, user_id, alert, current_price):
        message = (
            f"\u23F0 <b>Price Alert Triggered!</b>\n\n"
            f"<b>Pair:</b> {alert.pair}\n"
            f"<b>Target:</b> <code>{alert.target_price}</code>\n"
            f"<b>Current:</b> <code>{current_price}</code>\n"
            f"<b>Direction:</b> Price went {alert.direction} target"
        )
        await self.bot.send_message(
            chat_id=user_id,
            text=message,
            parse_mode="HTML",
        )
```

### Trade Journal Integration

```javascript
// Node.js trade journal entry creation
async function createJournalEntry(telegramUserId, signalData, result) {
  const entry = {
    telegramUserId,
    signalId: signalData.id,
    pair: signalData.pair,
    direction: signalData.direction,
    entryPrice: signalData.entry,
    exitPrice: result.exitPrice,
    stopLoss: signalData.stopLoss,
    takeProfit: result.takeProfitHit,
    pnlPips: calculatePnlPips(signalData, result),
    pnlPercent: calculatePnlPercent(signalData, result),
    notes: result.notes || '',
    openedAt: signalData.timestamp,
    closedAt: new Date().toISOString(),
    screenshot: result.screenshot || null,
  };

  await db.journal.insertOne(entry);

  // Update user stats
  await updateUserStats(telegramUserId, entry);

  return entry;
}

// Send journal summary to user
async function sendJournalSummary(chatId, telegramUserId, period = 'month') {
  const stats = await getJournalStats(telegramUserId, period);

  const message = `
<b>Trade Journal - ${period === 'month' ? 'This Month' : 'All Time'}</b>

<b>Total Trades:</b> ${stats.totalTrades}
<b>Win Rate:</b> ${stats.winRate}%
<b>Total Pips:</b> ${stats.totalPips}
<b>Best Trade:</b> ${stats.bestTradePips} pips (${stats.bestTradePair})
<b>Worst Trade:</b> ${stats.worstTradePips} pips (${stats.worstTradePair})
<b>Avg R:R Achieved:</b> ${stats.avgRR}

<b>Recent Trades:</b>
${stats.recentTrades.map(t =>
    `  ${t.pnlPips > 0 ? '\u2705' : '\u274C'} ${t.pair} ${t.pnlPips > 0 ? '+' : ''}${t.pnlPips} pips`
  ).join('\n')}
`;

  await bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
}
```

### IB (Introducing Broker) Verification Flow

```python
# Python IB verification conversation
from telegram.ext import ConversationHandler, MessageHandler, CallbackQueryHandler, filters

IB_ENTER_ACCOUNT, IB_ENTER_BROKER, IB_CONFIRM = range(10, 13)

def ib_verification_conversation():
    return ConversationHandler(
        entry_points=[CallbackQueryHandler(ib_start, pattern=r"^ib:verify$")],
        states={
            IB_ENTER_ACCOUNT: [
                MessageHandler(filters.TEXT & ~filters.COMMAND, ib_receive_account),
            ],
            IB_ENTER_BROKER: [
                MessageHandler(filters.TEXT & ~filters.COMMAND, ib_receive_broker),
            ],
            IB_CONFIRM: [
                CallbackQueryHandler(ib_confirm, pattern=r"^ib:confirm$"),
                CallbackQueryHandler(ib_cancel, pattern=r"^ib:cancel$"),
            ],
        },
        fallbacks=[CommandHandler("cancel", ib_cancel)],
        name="ib_verification",
    )

async def ib_start(update, context):
    query = update.callback_query
    await query.answer()
    await query.edit_message_text(
        "<b>IB Verification</b>\n\n"
        "Please enter your broker account number:\n"
        "(This is used to verify your trades under our IB program)",
        parse_mode="HTML",
    )
    return IB_ENTER_ACCOUNT

async def ib_receive_account(update, context):
    account = update.message.text.strip()
    if not account or len(account) < 4:
        await update.message.reply_text("Invalid account number. Please try again:")
        return IB_ENTER_ACCOUNT

    context.user_data["ib_account"] = account
    await update.message.reply_text(
        "Which broker is this account with?\n"
        "(e.g., Exness, ICMarkets, FBS)"
    )
    return IB_ENTER_BROKER

async def ib_receive_broker(update, context):
    broker = update.message.text.strip()
    context.user_data["ib_broker"] = broker

    account = context.user_data["ib_account"]
    await update.message.reply_text(
        f"<b>Verification Details:</b>\n\n"
        f"<b>Account:</b> <code>{account}</code>\n"
        f"<b>Broker:</b> {broker}\n\n"
        f"Confirm submission?",
        parse_mode="HTML",
        reply_markup=InlineKeyboardMarkup([
            [
                InlineKeyboardButton("Confirm", callback_data="ib:confirm"),
                InlineKeyboardButton("Cancel", callback_data="ib:cancel"),
            ]
        ]),
    )
    return IB_CONFIRM

async def ib_confirm(update, context):
    query = update.callback_query
    await query.answer()

    user_id = query.from_user.id
    account = context.user_data["ib_account"]
    broker = context.user_data["ib_broker"]

    # Submit verification request
    await submit_ib_verification(user_id, account, broker)

    await query.edit_message_text(
        "Verification submitted! We'll notify you once your account is confirmed.\n"
        "This usually takes 24-48 hours."
    )

    # Clean up conversation data
    context.user_data.pop("ib_account", None)
    context.user_data.pop("ib_broker", None)

    return ConversationHandler.END

async def ib_cancel(update, context):
    await update.effective_message.reply_text("Verification cancelled.")
    context.user_data.pop("ib_account", None)
    context.user_data.pop("ib_broker", None)
    return ConversationHandler.END
```

---

## Security Patterns

### Webhook URL Verification

```python
# Python: Verify webhook requests come from Telegram
from telegram.ext import Application

async def verify_webhook_request(request, expected_secret: str) -> bool:
    """Verify the X-Telegram-Bot-Api-Secret-Token header."""
    secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token")
    if not secret:
        return False
    # Use hmac.compare_digest to prevent timing attacks
    import hmac
    return hmac.compare_digest(secret, expected_secret)
```

```javascript
// Node.js: Middleware for webhook verification
function webhookSecretMiddleware(req, res, next) {
  const secret = req.headers['x-telegram-bot-api-secret-token'];
  const expected = process.env.WEBHOOK_SECRET;

  if (!secret || !crypto.timingSafeEqual(
    Buffer.from(secret),
    Buffer.from(expected)
  )) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}
```

### Bot Token Protection

```
# Environment variables (NEVER hardcode tokens)
TELEGRAM_BOT_TOKEN=your-bot-token-here
WEBHOOK_SECRET=random-secure-secret-string
ADMIN_USER_IDS=123456789,987654321

# .gitignore
.env
*.pkl
bot_state.json
```

```python
# Python: Load settings from environment
import os
from dataclasses import dataclass

@dataclass
class BotSettings:
    BOT_TOKEN: str = os.environ["TELEGRAM_BOT_TOKEN"]
    WEBHOOK_SECRET: str = os.environ["WEBHOOK_SECRET"]
    WEBHOOK_DOMAIN: str = os.environ.get("WEBHOOK_DOMAIN", "https://yourdomain.com")
    ADMIN_USER_IDS: list[int] = [
        int(uid) for uid in os.environ.get("ADMIN_USER_IDS", "").split(",") if uid
    ]
    FREE_CHANNEL_ID: int = int(os.environ.get("FREE_CHANNEL_ID", "0"))
    VIP_CHANNEL_ID: int = int(os.environ.get("VIP_CHANNEL_ID", "0"))
    PORT: int = int(os.environ.get("PORT", "8443"))

settings = BotSettings()
```

### User Authorization (Whitelist, Tier-Based Access)

```python
# Python: Authorization decorator/middleware
from functools import wraps
from enum import Enum

class UserTier(Enum):
    FREE = "free"
    VIP = "vip"
    ADMIN = "admin"

async def get_user_tier(user_id: int) -> UserTier:
    """Determine user's access tier."""
    if user_id in settings.ADMIN_USER_IDS:
        return UserTier.ADMIN

    user = await db.users.find_one({"telegram_id": user_id})
    if not user:
        return UserTier.FREE

    subscription = user.get("subscription")
    if subscription and subscription.get("expires_at", "") > datetime.utcnow().isoformat():
        return UserTier.VIP

    return UserTier.FREE

def require_tier(minimum_tier: UserTier):
    """Decorator to restrict command access by tier."""
    tier_order = {UserTier.FREE: 0, UserTier.VIP: 1, UserTier.ADMIN: 2}

    def decorator(handler):
        @wraps(handler)
        async def wrapper(update, context, *args, **kwargs):
            user_id = update.effective_user.id
            user_tier = await get_user_tier(user_id)

            if tier_order[user_tier] < tier_order[minimum_tier]:
                await update.effective_message.reply_text(
                    f"This feature requires {minimum_tier.value.upper()} access.\n"
                    f"Use /vip to upgrade your plan."
                )
                return

            return await handler(update, context, *args, **kwargs)
        return wrapper
    return decorator

# Usage
@require_tier(UserTier.VIP)
async def premium_signals_command(update, context):
    """Only VIP users can access this."""
    signals = await get_premium_signals()
    # ... send signals
```

```javascript
// Node.js: Authorization middleware
const UserTier = { FREE: 'free', VIP: 'vip', ADMIN: 'admin' };

async function getUserTier(telegramUserId) {
  if (ADMIN_USER_IDS.includes(telegramUserId)) return UserTier.ADMIN;

  const user = await db.users.findOne({ telegramUserId });
  if (!user) return UserTier.FREE;

  const sub = user.subscription;
  if (sub && new Date(sub.expiresAt) > new Date()) return UserTier.VIP;

  return UserTier.FREE;
}

function requireTier(minimumTier) {
  const tierOrder = { free: 0, vip: 1, admin: 2 };

  return async (callbackQuery) => {
    const userId = callbackQuery.from.id;
    const userTier = await getUserTier(userId);

    if (tierOrder[userTier] < tierOrder[minimumTier]) {
      await bot.answerCallbackQuery(callbackQuery.id, {
        text: `This requires ${minimumTier.toUpperCase()} access. Use /vip to upgrade.`,
        show_alert: true,
      });
      return false;
    }
    return true;
  };
}
```

### Rate Limiting Commands

```python
# Python: Simple in-memory rate limiter for bot commands
import time
from collections import defaultdict

class CommandRateLimiter:
    """Prevent command spam with per-user rate limiting."""

    def __init__(self, max_calls: int = 5, period: float = 60.0):
        self.max_calls = max_calls
        self.period = period
        self.calls: dict[int, list[float]] = defaultdict(list)

    def is_allowed(self, user_id: int) -> bool:
        now = time.time()
        # Remove old entries outside the window
        self.calls[user_id] = [
            t for t in self.calls[user_id] if now - t < self.period
        ]

        if len(self.calls[user_id]) >= self.max_calls:
            return False

        self.calls[user_id].append(now)
        return True

    def remaining(self, user_id: int) -> int:
        now = time.time()
        active = [t for t in self.calls[user_id] if now - t < self.period]
        return max(0, self.max_calls - len(active))

# Apply rate limiting in handlers
rate_limiter = CommandRateLimiter(max_calls=10, period=60)

async def rate_limited_handler(update, context, handler):
    user_id = update.effective_user.id
    if not rate_limiter.is_allowed(user_id):
        remaining = rate_limiter.remaining(user_id)
        await update.effective_message.reply_text(
            f"Rate limit reached. Try again in a moment.\n"
            f"({remaining} calls remaining in current window)"
        )
        return
    await handler(update, context)
```

```javascript
// Node.js: Rate limiter for bot commands
class CommandRateLimiter {
  constructor(maxCalls = 5, periodSeconds = 60) {
    this.maxCalls = maxCalls;
    this.period = periodSeconds * 1000;
    this.calls = new Map(); // userId -> [timestamps]
  }

  isAllowed(userId) {
    const now = Date.now();
    let timestamps = this.calls.get(userId) || [];

    // Prune old entries
    timestamps = timestamps.filter(t => now - t < this.period);

    if (timestamps.length >= this.maxCalls) {
      this.calls.set(userId, timestamps);
      return false;
    }

    timestamps.push(now);
    this.calls.set(userId, timestamps);
    return true;
  }

  remaining(userId) {
    const now = Date.now();
    const timestamps = (this.calls.get(userId) || [])
      .filter(t => now - t < this.period);
    return Math.max(0, this.maxCalls - timestamps.length);
  }
}

// Usage in message handler
const limiter = new CommandRateLimiter(10, 60);

async function handleMessage(message) {
  const userId = message.from.id;

  if (!limiter.isAllowed(userId)) {
    await bot.sendMessage(message.chat.id,
      'Rate limit reached. Please wait before sending more commands.'
    );
    return;
  }

  // Process the message...
}
```

---

## Architecture Decision Guide

### When to Use Python vs Node.js

| Concern | Python (python-telegram-bot) | Node.js (node-telegram-bot-api) |
|---------|------------------------------|----------------------------------|
| Signal engine integration | Best when analysis is Python-based (pandas, numpy) | Best when using JS/TS trading libraries |
| Mini App backend | Via Flask/FastAPI alongside bot | Natural fit with Express serving Mini App |
| Scheduled jobs | Built-in JobQueue | node-cron or node-schedule |
| Image generation | Pillow / matplotlib | Sharp (faster for compositing) |
| Conversation flows | Built-in ConversationHandler | Manual state machine required |
| Type safety | Type hints + dataclasses | TypeScript |

### Recommended Project Structure

```
aegis-bot/
  python-engine/           # Signal analysis + python-telegram-bot
    bot/
      __init__.py
      application.py       # ApplicationBuilder factory
      handlers/
        commands.py        # /start, /help, /signals
        callbacks.py       # Callback query router
        conversations.py   # ConversationHandler flows
      services/
        signals.py         # Signal formatting & delivery
        alerts.py          # Price alert engine
        journal.py         # Trade journal
      middleware/
        auth.py            # Tier-based authorization
        rate_limit.py      # Command rate limiting
      templates/
        messages.py        # Message formatters
      config.py            # Settings from env
    main.py                # Entry point
    requirements.txt

  node-server/             # Webhook server + Mini App backend
    src/
      bot/
        webhook.js         # Express webhook endpoint
        callbacks.js       # Callback query router
        keyboards.js       # Inline keyboard builders
        templates.js       # Message templates
      mini-app/
        auth.js            # initData validation
        routes.js          # Mini App API routes
      services/
        signals.js         # Signal card generation (Sharp)
        alerts.js          # Price alert service
        auth.js            # User tier management
      middleware/
        telegram-auth.js   # Webhook secret verification
        rate-limit.js      # Rate limiter
    server.js              # Entry point
    package.json
```
