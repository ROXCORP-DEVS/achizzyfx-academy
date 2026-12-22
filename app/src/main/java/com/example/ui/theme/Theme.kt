package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

private val AchizzyDarkColorScheme = darkColorScheme(
    primary = EagleGold,
    onPrimary = ObsidianCanvas,
    primaryContainer = GoldContainerTint,
    onPrimaryContainer = SpecularGold,
    secondary = CandlestickEmerald,
    onSecondary = ObsidianCanvas,
    secondaryContainer = EmeraldContainerTint,
    onSecondaryContainer = CrystalEmerald,
    tertiary = BrushedPlatinum,
    onTertiary = ObsidianCanvas,
    background = ObsidianCanvas,
    onBackground = TextPrimaryInk,
    surface = WorkstationSurface,
    onSurface = TextPrimaryInk,
    surfaceVariant = ElevatedSurface,
    onSurfaceVariant = TextSecondaryInk,
    surfaceContainerLowest = ObsidianCanvas,
    surfaceContainerLow = WorkstationSurface,
    surfaceContainer = WorkstationSurface,
    surfaceContainerHigh = ElevatedSurface,
    surfaceContainerHighest = ElevatedSurface,
    outline = DeepBronze,
    outlineVariant = SubtleHairline,
    error = BearishCrimson,
    onError = TextPrimaryInk,
    errorContainer = CrimsonContainerTint,
    onErrorContainer = BearishCrimson
)

val AchizzyShapes = Shapes(
    extraSmall = RoundedCornerShape(6.dp),
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(14.dp),
    large = RoundedCornerShape(18.dp),
    extraLarge = RoundedCornerShape(24.dp)
)

@Composable
fun AchizzyFxTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = AchizzyDarkColorScheme,
        typography = AppTypography,
        shapes = AchizzyShapes,
        content = content
    )
}
