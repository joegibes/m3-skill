package {{PACKAGE}}.ui.screens

import android.content.res.Configuration
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalToggleButton
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumFlexibleTopAppBar
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Slider
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.SheetValue
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.material3.rememberSliderState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.tooling.preview.Devices
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import kotlin.math.roundToInt
import {{PACKAGE}}.ui.theme.AppTheme
import {{PACKAGE}}.ui.theme.TabularNumbers
import {{PACKAGE}}.ui.theme.extendedColors

@Immutable
data class ZoneReading(
    val id: String,
    val name: String,
    val currentTemp: Int,
    val targetTemp: Int,
) : java.io.Serializable

private enum class ClimatePreset(val label: String, val targetTemp: Int) {
    Eco("Eco", 67),
    Home("Home", 71),
    Boost("Warm", 74),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(modifier: Modifier = Modifier) {
    val layoutDirection = LocalLayoutDirection.current
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    // Save only small demo data. Real device state belongs in the data layer.
    var zones by rememberSaveable {
        mutableStateOf(
            arrayListOf(
                ZoneReading(id = "living", name = "Living room", currentTemp = 70, targetTemp = 71),
                ZoneReading(id = "studio", name = "Studio", currentTemp = 69, targetTemp = 71),
                ZoneReading(id = "bedroom", name = "Bedroom", currentTemp = 68, targetTemp = 71),
            ),
        )
    }
    var editingZoneId by rememberSaveable { mutableStateOf<String?>(null) }

    val selectedPreset = ClimatePreset.entries.firstOrNull { preset ->
        zones.all { it.targetTemp == preset.targetTemp }
    }
    val primaryZone = zones.first()
    val statusText = when {
        primaryZone.currentTemp < primaryZone.targetTemp -> "Heating to ${primaryZone.targetTemp}°"
        primaryZone.currentTemp > primaryZone.targetTemp -> "Cooling to ${primaryZone.targetTemp}°"
        else -> "Holding ${primaryZone.targetTemp}°"
    }

    Scaffold(
        modifier = modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            MediumFlexibleTopAppBar(
                title = { Text("Climate", style = MaterialTheme.typography.headlineSmallEmphasized) },
                scrollBehavior = scrollBehavior,
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) },
    ) { innerPadding ->
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
            LazyColumn(
                modifier = Modifier
                    .widthIn(max = 672.dp)
                    .fillMaxSize()
                    .consumeWindowInsets(innerPadding),
                contentPadding = PaddingValues(
                    start = innerPadding.calculateStartPadding(layoutDirection) + 16.dp,
                    end = innerPadding.calculateEndPadding(layoutDirection) + 16.dp,
                    top = innerPadding.calculateTopPadding() + 8.dp,
                    bottom = innerPadding.calculateBottomPadding() + 24.dp,
                ),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                item(key = "hero") {
                    Surface(
                        modifier = Modifier
                            .widthIn(max = 640.dp)
                            .fillMaxWidth()
                            .padding(bottom = 14.dp),
                        shape = MaterialTheme.shapes.extraLargeIncreased,
                        color = MaterialTheme.colorScheme.primaryContainer,
                        contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                    ) {
                        Column(
                            modifier = Modifier.padding(24.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Text(
                                text = primaryZone.name,
                                style = MaterialTheme.typography.titleMediumEmphasized,
                            )
                            Surface(
                                shape = MaterialTheme.shapes.small,
                                color = MaterialTheme.extendedColors.successContainer,
                                contentColor = MaterialTheme.extendedColors.onSuccessContainer,
                            ) {
                                Text(
                                    text = statusText,
                                    style = MaterialTheme.typography.labelMediumEmphasized,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                )
                            }
                            Text(
                                text = "${primaryZone.currentTemp}°",
                                style = MaterialTheme.typography.displayLargeEmphasized.copy(
                                    fontFeatureSettings = TabularNumbers,
                                ),
                            )
                        }
                    }
                }

                item(key = "presets") {
                    Column(
                        modifier = Modifier
                            .widthIn(max = 640.dp)
                            .fillMaxWidth()
                            .padding(bottom = 14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = "Preset",
                            style = MaterialTheme.typography.titleSmallEmphasized,
                            modifier = Modifier.semantics { heading() },
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                        ) {
                            ClimatePreset.entries.forEachIndexed { index, preset ->
                                val shapes = when (index) {
                                    0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                    ClimatePreset.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                    else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                                }
                                FilledTonalToggleButton(
                                    checked = selectedPreset == preset,
                                    onCheckedChange = { checked ->
                                        if (checked) {
                                            val previousZones = zones
                                            zones = ArrayList(zones.map { it.copy(targetTemp = preset.targetTemp) })
                                            scope.launch {
                                                snackbarHostState.currentSnackbarData?.dismiss()
                                                val result = snackbarHostState.showSnackbar(
                                                    message = "${preset.label} target set to ${preset.targetTemp}°",
                                                    actionLabel = "Undo",
                                                    duration = SnackbarDuration.Short,
                                                )
                                                if (result == SnackbarResult.ActionPerformed) {
                                                    zones = previousZones
                                                }
                                            }
                                        }
                                    },
                                    shapes = shapes,
                                    modifier = Modifier
                                        .weight(1f)
                                        .semantics { role = Role.RadioButton },
                                ) {
                                    Text(preset.label, maxLines = 1)
                                }
                            }
                        }
                    }
                }

                item(key = "zones-heading") {
                    Text(
                        text = "Zones",
                        style = MaterialTheme.typography.titleSmallEmphasized,
                        modifier = Modifier
                            .padding(bottom = 6.dp)
                            .semantics { heading() },
                    )
                }

                itemsIndexed(items = zones, key = { _, zone -> zone.id }) { index, zone ->
                    SegmentedListItem(
                        colors = ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                        onClick = { editingZoneId = zone.id },
                        shapes = ListItemDefaults.segmentedShapes(index = index, count = zones.size),
                        supportingContent = { Text("Target ${zone.targetTemp}°") },
                        trailingContent = {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Text(
                                    text = "${zone.currentTemp}°",
                                    style = MaterialTheme.typography.titleMediumEmphasized.copy(
                                        fontFeatureSettings = TabularNumbers,
                                    ),
                                )
                                Icon(
                                    imageVector = Icons.Rounded.Edit,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        },
                    ) {
                        Text(zone.name, style = MaterialTheme.typography.titleMedium)
                    }
                }
            }
        }
    }

    val editingZone = zones.firstOrNull { it.id == editingZoneId }
    if (editingZone != null) {
        val sheetState = rememberBottomSheetState(
            initialValue = SheetValue.Hidden,
            enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded),
        )
        val slider = rememberSliderState(
            value = editingZone.targetTemp.toFloat(),
            trackRange = 60f..78f,
            steps = 17,
        )

        ModalBottomSheet(
            onDismissRequest = { editingZoneId = null },
            sheetState = sheetState,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 24.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Text(
                    text = editingZone.name,
                    style = MaterialTheme.typography.headlineSmallEmphasized,
                )
                Text(
                    text = "${slider.value.roundToInt()}°",
                    style = MaterialTheme.typography.displaySmallEmphasized.copy(
                        fontFeatureSettings = TabularNumbers,
                    ),
                    color = MaterialTheme.colorScheme.primary,
                )
                Slider(state = slider, onValueChange = { slider.value = it })
                Button(
                    onClick = {
                        val updated = slider.value.roundToInt()
                        val previousZones = zones
                        zones = ArrayList(zones.map {
                            if (it.id == editingZone.id) it.copy(targetTemp = updated) else it
                        })
                        editingZoneId = null
                        scope.launch {
                            snackbarHostState.currentSnackbarData?.dismiss()
                            val result = snackbarHostState.showSnackbar(
                                message = "${editingZone.name} target set to $updated°",
                                actionLabel = "Undo",
                                duration = SnackbarDuration.Short,
                            )
                            if (result == SnackbarResult.ActionPerformed) {
                                zones = previousZones
                            }
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    shapes = ButtonDefaults.shapes(),
                ) {
                    Text("Save target")
                }
                Spacer(Modifier.height(16.dp))
            }
        }
    }
}

@Preview(name = "Dashboard Light", device = Devices.PHONE, showBackground = true)
@Composable
private fun DashboardScreenLightPreview() {
    AppTheme(dynamicColor = false) { DashboardScreen() }
}

@Preview(
    name = "Dashboard Dark",
    device = Devices.PHONE,
    uiMode = Configuration.UI_MODE_NIGHT_YES,
    showBackground = true,
)
@Composable
private fun DashboardScreenDarkPreview() {
    AppTheme(darkTheme = true, dynamicColor = false) { DashboardScreen() }
}
