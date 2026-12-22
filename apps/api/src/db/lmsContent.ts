// Auto-generated from aegisbot server/schema.sql academy seed data.
// Prose preserved verbatim from the SQL source; only SQL-level escapes were
// resolved: doubled apostrophes, backslash-n newlines, and backslash-quote.

export type LmsCategorySeed = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  orderIndex: number;
};

export type LmsLessonSeed = {
  slug: string;
  categorySlug: string;
  title: string;
  description: string;
  bodyMarkdown: string;
  estimatedMinutes: number;
  isPremium: boolean;
  orderIndex: number;
};

export const LMS_CATEGORIES: LmsCategorySeed[] = [
  {
    slug: "forex-basics",
    name: "Forex Basics",
    description: "Learn the fundamentals of forex trading",
    icon: "BookOpen",
    orderIndex: 1,
  },
  {
    slug: "technical-analysis",
    name: "Technical Analysis",
    description: "Master chart patterns and indicators",
    icon: "TrendingUp",
    orderIndex: 2,
  },
  {
    slug: "risk-management",
    name: "Risk Management",
    description: "Protect your capital with proper risk rules",
    icon: "Shield",
    orderIndex: 3,
  },
  {
    slug: "trading-psychology",
    name: "Trading Psychology",
    description: "Master your emotions and discipline",
    icon: "Brain",
    orderIndex: 4,
  },
  {
    slug: "ea-automation",
    name: "EA & Automation",
    description: "Automate your trading with Expert Advisors",
    icon: "Bot",
    orderIndex: 5,
  },
];

export const LMS_LESSONS: LmsLessonSeed[] = [
  {
    slug: "what-is-forex",
    categorySlug: "forex-basics",
    title: "What is Forex?",
    description: "Introduction to the foreign exchange market and how it works",
    estimatedMinutes: 15,
    isPremium: false,
    orderIndex: 1,
    bodyMarkdown: `The foreign exchange (Forex) market is the largest financial market in the world, with over $7.5 trillion traded daily. It is a decentralized, global marketplace where currencies are bought and sold.

## Key Concepts

- **Currency Pairs**: Currencies are always traded in pairs (e.g., EUR/USD). When you buy one currency, you simultaneously sell the other.
- **Market Hours**: Forex operates 24 hours a day, 5 days a week, across major sessions: Sydney, Tokyo, London, and New York.
- **Participants**: Central banks, commercial banks, hedge funds, corporations, and retail traders all participate.
- **Liquidity**: The major pairs (EUR/USD, GBP/USD, USD/JPY) have the highest liquidity and tightest spreads.

## Why Trade Forex?

1. High liquidity — easy to enter and exit positions
2. 24/5 market — trade around your schedule
3. Leverage — control larger positions with less capital
4. Low transaction costs — tight spreads on major pairs`,
  },
  {
    slug: "currency-pairs",
    categorySlug: "forex-basics",
    title: "Understanding Currency Pairs",
    description: "Learn how currency pairs work, base vs quote currency, and major/minor/exotic pairs",
    estimatedMinutes: 12,
    isPremium: false,
    orderIndex: 2,
    bodyMarkdown: `Every Forex trade involves buying one currency while selling another. These are represented as currency pairs.

## Structure

- **Base Currency**: The first currency in the pair (e.g., EUR in EUR/USD)
- **Quote Currency**: The second currency (e.g., USD in EUR/USD)
- **Price**: How much of the quote currency equals one unit of the base

## Categories

- **Majors**: EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD
- **Minors/Crosses**: EUR/GBP, EUR/JPY, GBP/JPY (no USD involved)
- **Exotics**: USD/TRY, USD/MXN, EUR/ZAR (emerging market currencies)

## Pips and Lot Sizes

- A **pip** is the smallest price movement (usually 0.0001 for most pairs, 0.01 for JPY pairs)
- Standard lot = 100,000 units, mini lot = 10,000, micro lot = 1,000`,
  },
  {
    slug: "leverage-margin",
    categorySlug: "forex-basics",
    title: "Leverage and Margin",
    description: "How leverage amplifies both gains and losses in forex trading",
    estimatedMinutes: 10,
    isPremium: false,
    orderIndex: 3,
    bodyMarkdown: `Leverage allows you to control a large position with a small amount of capital. While it can amplify profits, it equally amplifies losses.

## How Leverage Works

- **Leverage Ratio**: Expressed as a ratio (e.g., 1:100 means you control $100,000 with $1,000)
- **Margin**: The collateral required to open and maintain a leveraged position
- **Used Margin**: The amount of your account currently locked as collateral
- **Free Margin**: Available equity that can be used for new positions

## The Double-Edged Sword

With 1:100 leverage:
- A 1% move in your favor = 100% return on margin
- A 1% move against you = 100% loss of margin (margin call)

## Risk Rules

1. Never use maximum leverage — 1:10 to 1:30 is safer for most traders
2. Always use stop losses
3. Calculate position size based on risk, not leverage
4. Understand margin calls and stop-out levels`,
  },
  {
    slug: "order-types",
    categorySlug: "forex-basics",
    title: "Order Types Explained",
    description: "Market orders, limit orders, stop orders, and when to use each",
    estimatedMinutes: 12,
    isPremium: false,
    orderIndex: 4,
    bodyMarkdown: `Understanding order types is fundamental to executing your trading strategy effectively.

## Market Orders
- Executed immediately at the current market price
- Best when you need instant entry/exit
- May experience slippage in fast markets

## Pending Orders

### Buy/Sell Limit
- Place an order below (buy limit) or above (sell limit) the current price
- You expect the price to reverse after reaching your level
- "Buy low, sell high" approach

### Buy/Sell Stop
- Place an order above (buy stop) or below (sell stop) the current price
- You expect the price to continue in that direction
- Used for breakout trading

## Advanced Order Types
- **OCO (One Cancels Other)**: Two orders where filling one cancels the other
- **Trailing Stop**: Stop loss that follows price at a fixed distance
- **Take Profit**: Automatic close at your profit target`,
  },
  {
    slug: "candlestick-basics",
    categorySlug: "technical-analysis",
    title: "Candlestick Patterns",
    description: "Reading price action through candlestick formations",
    estimatedMinutes: 20,
    isPremium: false,
    orderIndex: 1,
    bodyMarkdown: `Candlesticks are the foundation of technical analysis. Each candle tells a story of the battle between buyers and sellers.

## Anatomy of a Candlestick

- **Open**: Price at the start of the period
- **High**: Highest price reached
- **Low**: Lowest price reached
- **Close**: Price at the end of the period
- **Body**: Range between open and close
- **Wick/Shadow**: Lines showing high and low

## Key Single-Candle Patterns

- **Doji**: Open = Close, indecision signal
- **Hammer**: Small body at top, long lower wick, bullish reversal
- **Shooting Star**: Small body at bottom, long upper wick, bearish reversal
- **Marubozu**: Full body, no wicks, strong momentum

## Multi-Candle Patterns

- **Engulfing**: Second candle completely covers the first
- **Morning/Evening Star**: Three-candle reversal patterns
- **Three White Soldiers / Black Crows**: Strong trend continuation`,
  },
  {
    slug: "support-resistance",
    categorySlug: "technical-analysis",
    title: "Support and Resistance",
    description: "Identifying key price levels where the market tends to reverse",
    estimatedMinutes: 18,
    isPremium: false,
    orderIndex: 2,
    bodyMarkdown: `Support and resistance are the most important concepts in technical analysis. They represent price levels where buying or selling pressure is strong enough to reverse the trend.

## Support
- A price level where demand is strong enough to prevent further decline
- Think of it as a "floor" where buyers step in
- The more times a level is tested and holds, the stronger it is

## Resistance
- A price level where supply is strong enough to prevent further advance
- Think of it as a "ceiling" where sellers emerge
- Once broken, resistance becomes support (and vice versa) — this is called "role reversal"

## How to Identify S/R Levels

1. **Previous highs and lows** — swing points on the chart
2. **Round numbers** — psychological levels (e.g., 1.1000)
3. **Trendlines** — diagonal support/resistance
4. **Moving averages** — dynamic support/resistance
5. **Fibonacci levels** — mathematical retracement levels

## Trading S/R

- Buy at support with a stop below
- Sell at resistance with a stop above
- Wait for confirmation (candlestick pattern, volume spike)
- Breakouts with volume are more reliable`,
  },
  {
    slug: "indicators-overview",
    categorySlug: "technical-analysis",
    title: "Technical Indicators Overview",
    description: "Moving averages, RSI, MACD, and how to combine indicators effectively",
    estimatedMinutes: 22,
    isPremium: false,
    orderIndex: 3,
    bodyMarkdown: `Technical indicators are mathematical calculations based on price and/or volume. They help identify trends, momentum, and potential reversals.

## Trend Indicators

### Moving Averages (MA)
- **SMA**: Simple average of last N periods
- **EMA**: Weighted toward recent prices, reacts faster
- Common periods: 20, 50, 100, 200
- Golden Cross (50 crosses above 200) = bullish
- Death Cross (50 crosses below 200) = bearish

## Momentum Indicators

### RSI (Relative Strength Index)
- Oscillates between 0 and 100
- Above 70 = overbought, Below 30 = oversold
- Divergences signal potential reversals

### MACD (Moving Average Convergence Divergence)
- MACD line = 12 EMA - 26 EMA
- Signal line = 9 EMA of MACD
- Crossovers signal trend changes
- Histogram shows momentum strength

## Combining Indicators

Never rely on a single indicator. Use a combination:
1. One trend indicator (MA)
2. One momentum indicator (RSI or MACD)
3. Price action for confirmation`,
  },
  {
    slug: "chart-patterns",
    categorySlug: "technical-analysis",
    title: "Chart Patterns",
    description: "Head and shoulders, triangles, flags, and other continuation/reversal patterns",
    estimatedMinutes: 20,
    isPremium: true,
    orderIndex: 4,
    bodyMarkdown: `Chart patterns are recognizable formations on price charts that signal potential future price movements.

## Reversal Patterns

### Head and Shoulders
- Three peaks: middle (head) highest, sides (shoulders) lower
- Neckline connects the lows between peaks
- Break below neckline = bearish confirmation
- Inverse H&S is the bullish version

### Double Top / Double Bottom
- "M" shape at resistance = double top (bearish)
- "W" shape at support = double bottom (bullish)
- Wait for neckline break for confirmation

## Continuation Patterns

### Triangles
- **Ascending**: Flat resistance, rising support → bullish
- **Descending**: Flat support, falling resistance → bearish
- **Symmetric**: Converging lines → breakout in either direction

### Flags and Pennants
- Short consolidation against the trend
- Usually resolve in the direction of the prior trend
- Measure the flagpole for target distance

## Pattern Trading Rules

1. Always wait for confirmation (breakout candle close)
2. Volume should increase on the breakout
3. Set targets using the pattern height
4. Always use stop losses below the breakout level`,
  },
  {
    slug: "position-sizing",
    categorySlug: "risk-management",
    title: "Position Sizing",
    description: "How to calculate the right position size for every trade",
    estimatedMinutes: 15,
    isPremium: false,
    orderIndex: 1,
    bodyMarkdown: `Position sizing is the most important skill in trading. It determines how much capital you risk on each trade and is the key to long-term survival.

## The 1-2% Rule

Never risk more than 1-2% of your account on a single trade. This ensures you can survive a losing streak.

## Position Size Formula

\`\`\`
Position Size = (Account Risk $) / (Stop Loss in Pips × Pip Value)

Example:
- Account: $10,000
- Risk: 1% = $100
- Stop Loss: 30 pips
- Pip Value (1 standard lot EUR/USD): $10/pip

Position Size = $100 / (30 × $10) = 0.33 lots
\`\`\`

## Steps to Calculate

1. Determine your risk per trade (1-2% of account)
2. Identify your stop loss level (technical, not arbitrary)
3. Calculate the distance in pips
4. Use the formula to find your lot size
5. Adjust for your broker's minimum lot size

## Common Mistakes

- Using fixed lot sizes regardless of stop distance
- Moving stop loss further to "fit" a larger position
- Risking more after a losing streak (revenge trading)`,
  },
  {
    slug: "stop-loss-strategies",
    categorySlug: "risk-management",
    title: "Stop Loss Strategies",
    description: "Where to place stop losses and how to manage them during a trade",
    estimatedMinutes: 12,
    isPremium: false,
    orderIndex: 2,
    bodyMarkdown: `A stop loss is your insurance policy. It defines the maximum amount you are willing to lose on a trade before the market proves your analysis wrong.

## Types of Stop Losses

### Fixed Stop
- Placed at a specific price level
- Does not move once set
- Simple and disciplined

### Trailing Stop
- Follows price at a fixed distance
- Locks in profits as price moves in your favor
- Can be based on ATR, pips, or structure

### Time Stop
- Exit if the trade hasn't moved after N periods
- Prevents capital from being tied up in stagnant trades

## Where to Place Stop Losses

1. **Below/Above Structure**: Beyond the recent swing low/high
2. **ATR-Based**: 1.5-2× ATR from entry
3. **Support/Resistance**: Just beyond key levels
4. **Moving Average**: Beyond a dynamic level (e.g., 50 EMA)

## Rules

- NEVER widen a stop loss
- Place stops based on technical levels, not dollar amounts
- Consider spread and slippage in your stop distance
- If your stop is too far, reduce position size instead`,
  },
  {
    slug: "risk-reward-ratio",
    categorySlug: "risk-management",
    title: "Risk-Reward Ratio",
    description: "Why R:R matters more than win rate and how to find high R:R setups",
    estimatedMinutes: 15,
    isPremium: false,
    orderIndex: 3,
    bodyMarkdown: `The risk-reward ratio (R:R) compares how much you risk to how much you could potentially gain. It is one of the most important metrics in trading.

## Understanding R:R

- **1:1** — Risk $100 to make $100
- **1:2** — Risk $100 to make $200
- **1:3** — Risk $100 to make $300

## Why R:R > Win Rate

With a 1:2 R:R, you only need to win 34% of the time to break even. With 1:3, you only need 25%.

| Win Rate | 1:1 R:R | 1:2 R:R | 1:3 R:R |
|----------|---------|---------|---------|
| 30%      | -$1,000 | +$200   | +$1,400 |
| 40%      | -$200   | +$800   | +$2,200 |
| 50%      | +$500   | +$1,500 | +$2,500 |

## How to Find High R:R Trades

1. Enter near support/resistance (tight stop)
2. Target the next major level (large potential)
3. Use multiple TP levels (partial profits)
4. Let winners run with trailing stops

## Minimum Acceptable R:R

- Never take trades below 1:1.5
- Aim for 1:2 or better on most trades
- High-probability setups can be taken at 1:1.5`,
  },
  {
    slug: "emotional-discipline",
    categorySlug: "trading-psychology",
    title: "Emotional Discipline",
    description: "Managing fear, greed, and FOMO to make rational trading decisions",
    estimatedMinutes: 15,
    isPremium: false,
    orderIndex: 1,
    bodyMarkdown: `Trading psychology is often the difference between profitable traders and those who struggle. Your biggest enemy in trading is not the market — it is yourself.

## The Four Horsemen of Trading Destruction

### Fear
- Closes winning trades too early
- Prevents you from taking valid setups
- Creates hesitation at critical moments

### Greed
- Holds trades too long hoping for more
- Increases position size after wins
- Ignores risk management rules

### FOMO (Fear of Missing Out)
- Chases price after a move has started
- Enters without proper analysis
- Buys at the top, sells at the bottom

### Revenge Trading
- Increases size after a loss to "make it back"
- Takes setups that don't meet criteria
- Leads to the largest losses

## Building Discipline

1. **Trade your plan** — every entry must meet your criteria
2. **Accept losses** — they are the cost of doing business
3. **Journal every trade** — review emotions, not just numbers
4. **Take breaks** — step away after 2-3 consecutive losses
5. **Start small** — prove consistency before scaling up`,
  },
  {
    slug: "trading-plan",
    categorySlug: "trading-psychology",
    title: "Building a Trading Plan",
    description: "How to create and follow a structured trading plan",
    estimatedMinutes: 18,
    isPremium: false,
    orderIndex: 2,
    bodyMarkdown: `A trading plan is a written set of rules that defines your entire trading approach. Without one, you are gambling, not trading.

## Components of a Trading Plan

### 1. Market Analysis
- Which timeframes do you analyze?
- Which pairs do you trade?
- What sessions do you trade?

### 2. Entry Criteria
- What conditions must be met to enter?
- Which indicators or patterns do you use?
- What confirms the setup?

### 3. Exit Rules
- Where is your stop loss placed?
- What are your take profit levels?
- When do you trail or close early?

### 4. Risk Management
- Maximum risk per trade (%)
- Maximum daily loss limit
- Maximum open positions

### 5. Routine
- Pre-market analysis time
- Trade review schedule
- Weekly performance review

## Rules for Success

- Write your plan and review it daily
- Never deviate from your rules during live trading
- Adjust the plan only during review sessions, not in the heat of the moment
- A simple plan followed consistently beats a complex plan followed rarely`,
  },
  {
    slug: "journaling",
    categorySlug: "trading-psychology",
    title: "The Power of Journaling",
    description: "Why keeping a trading journal accelerates your growth as a trader",
    estimatedMinutes: 12,
    isPremium: false,
    orderIndex: 3,
    bodyMarkdown: `A trading journal is the single most powerful tool for improvement. It transforms random trades into data you can analyze and learn from.

## What to Record

1. **Trade Details**: Pair, direction, entry, exit, lot size
2. **Setup**: What pattern or signal triggered the entry?
3. **Emotional State**: How did you feel before, during, and after?
4. **Outcome**: P&L in pips and dollars
5. **Screenshots**: Chart at entry and exit
6. **Lessons**: What would you do differently?

## How to Use Your Journal

### Weekly Review
- Total P&L and win rate
- Best and worst trades
- Patterns in your mistakes

### Monthly Review
- Are you following your plan?
- Which setups are most profitable?
- Which pairs/sessions work best for you?

### Identifying Patterns
- Do you lose more on Mondays?
- Do you overtrade after a win?
- Are your stop losses too tight?

## The AchizzyFX Journal

Use the built-in Trading Journal in your portal to log every trade. Tag trades with emotions, strategies, and outcomes. The data will reveal your strengths and weaknesses over time.`,
  },
  {
    slug: "what-is-ea",
    categorySlug: "ea-automation",
    title: "What is an Expert Advisor?",
    description: "Understanding how EAs work and how they can automate your trading",
    estimatedMinutes: 15,
    isPremium: true,
    orderIndex: 1,
    bodyMarkdown: `An Expert Advisor (EA) is a program that runs on the MetaTrader platform and can execute trades automatically based on predefined rules.

## How EAs Work

1. **Signal Generation**: The EA receives trading signals (from our AI engine)
2. **Risk Calculation**: Position size is calculated based on your risk settings
3. **Order Execution**: The EA places the trade on your MT5 account
4. **Trade Management**: SL, TP, and trailing stops are managed automatically

## Benefits of Using an EA

- **24/5 Execution**: Never miss a signal, even when you are away
- **Emotion-Free**: Trades are executed without fear or greed
- **Speed**: Orders are placed in milliseconds
- **Consistency**: Every signal is treated the same way
- **Backtesting**: Strategies can be tested on historical data

## Risks and Limitations

- Technical failures (internet, platform crashes)
- Over-optimization (curve fitting to past data)
- Market conditions change (strategy may stop working)
- Requires monitoring — not truly "set and forget"

## The AchizzyFX EA

Our EA connects to the AI signal feed and automatically trades on your MT5 account. You control the risk settings, lot sizes, and which signals to follow.`,
  },
  {
    slug: "setting-up-ea",
    categorySlug: "ea-automation",
    title: "Setting Up Your EA",
    description: "Step-by-step guide to installing and configuring the AchizzyFX EA",
    estimatedMinutes: 20,
    isPremium: true,
    orderIndex: 2,
    bodyMarkdown: `Follow these steps to get the AchizzyFX Expert Advisor running on your MT5 account.

## Prerequisites

1. Active Auto-Trade Pro subscription
2. MetaTrader 5 installed on a Windows PC or VPS
3. Your EA feed key from the Auto-Trade page
4. A funded broker account (we recommend Exness)

## Installation Steps

### Step 1: Download the EA
- Go to the Auto-Trade page in your portal
- Click "Download AchizzyFX_EA.mq5"
- The file is pre-configured with your feed credentials

### Step 2: Install in MT5
- Open MT5 and click File → Open Data Folder
- Navigate to MQL5/Experts/
- Copy the .mq5 file here
- Restart MT5 or refresh the Navigator panel

### Step 3: Attach to Chart
- Drag the EA from Navigator onto any chart
- Enable "Allow Algo Trading" in the dialog
- Set your risk parameters

### Step 4: Configure Settings
- **Risk per trade**: 1-2% recommended
- **Max open trades**: Start with 1-3
- **Pairs**: Select which signals to follow
- **Session filter**: Limit to active sessions

## Verification

- Check the Experts tab in MT5 for log messages
- Confirm the EA is receiving signals
- Place a test trade on demo first`,
  },
  {
    slug: "ea-risk-settings",
    categorySlug: "ea-automation",
    title: "EA Risk Configuration",
    description: "Optimizing your EA risk settings for your account size and style",
    estimatedMinutes: 15,
    isPremium: true,
    orderIndex: 3,
    bodyMarkdown: `Proper risk configuration is critical when using an Expert Advisor. The EA will trade exactly as you configure it.

## Key Settings

### Risk Per Trade
- **Conservative**: 0.5-1% per trade
- **Moderate**: 1-2% per trade
- **Aggressive**: 2-5% per trade (not recommended)

### Maximum Open Trades
- Start with 1-3 concurrent positions
- More positions = more diversification but also more risk
- Total risk = risk per trade × max open trades

### Lot Size Mode
- **Auto**: Calculated from risk % and stop loss distance
- **Fixed**: Same lot size regardless of stop distance
- Auto is strongly recommended

### Drawdown Protection
- Set a maximum daily loss (e.g., 5% of account)
- The EA will stop trading if this is hit
- Prevents catastrophic losses during bad streaks

## Monitoring Your EA

1. Check performance weekly
2. Review the journal for unusual behavior
3. Adjust risk if account size changes significantly
4. Pause the EA during high-impact news events

## VPS Recommendation

For 24/5 operation, run MT5 on a VPS (Virtual Private Server) near your broker's servers. This ensures:
- Zero downtime from power/internet issues
- Faster order execution
- Reliable signal processing`,
  },
];
