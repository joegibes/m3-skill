package {{PACKAGE}}.ui.screens

import android.content.res.Configuration
import android.os.Build
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.material3.RadioButton
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalToggleButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumFlexibleTopAppBar
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.SheetValue
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.draw.clip
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.tooling.preview.Devices
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import {{PACKAGE}}.ui.theme.AppTheme

private enum class NotificationMode(
    val label: String,
    val allowCalls: Boolean,
    val allowBadges: Boolean,
) {
    Standard("Standard", allowCalls = true, allowBadges = true),
    Focus("Focus", allowCalls = true, allowBadges = false),
    Quiet("Quiet", allowCalls = false, allowBadges = false),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    dynamicColor: Boolean,
    onDynamicColorChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
) {
    val layoutDirection = LocalLayoutDirection.current
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    var allowCalls by rememberSaveable { mutableStateOf(true) }
    var allowBadges by rememberSaveable { mutableStateOf(true) }
    var showScheduleSheet by rememberSaveable { mutableStateOf(false) }
    var quietWindowLabel by rememberSaveable { mutableStateOf("22:00 – 07:00") }

    val activeMode = NotificationMode.entries.firstOrNull {
        it.allowCalls == allowCalls && it.allowBadges == allowBadges
    }
    val alertSummary = when {
        !allowCalls && !allowBadges -> "Silenced — no sounds or badges"
        allowCalls && !allowBadges -> "Calls only — badges hidden"
        allowCalls && allowBadges -> "All alerts active"
        else -> "Badges only — calls silenced"
    }
    val paletteSummary = if (dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) "Wallpaper palette" else "Brand palette"
    val statusDescription = "$alertSummary · $paletteSummary"

    Scaffold(
        modifier = modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            MediumFlexibleTopAppBar(
                title = { Text("Settings", style = MaterialTheme.typography.headlineSmallEmphasized) },
                scrollBehavior = scrollBehavior,
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) },
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .consumeWindowInsets(innerPadding),
            contentPadding = PaddingValues(
                start = innerPadding.calculateStartPadding(layoutDirection) + 16.dp,
                end = innerPadding.calculateEndPadding(layoutDirection) + 16.dp,
                top = innerPadding.calculateTopPadding() + 8.dp,
                bottom = innerPadding.calculateBottomPadding() + 24.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            item(key = "status-card") {
                Surface(
                    modifier = Modifier.widthIn(max = 640.dp).fillMaxWidth(),
                    shape = MaterialTheme.shapes.extraLargeIncreased,
                    color = MaterialTheme.colorScheme.primaryContainer,
                    contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Text(
                            text = activeMode?.label ?: "Custom",
                            style = MaterialTheme.typography.headlineSmallEmphasized,
                        )
                        Text(
                            text = statusDescription,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                }
            }

            item(key = "mode-group") {
                Column(
                    modifier = Modifier.widthIn(max = 640.dp).fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(
                        text = "Mode preset",
                        style = MaterialTheme.typography.titleSmallEmphasized,
                        modifier = Modifier.semantics { heading() },
                    )
                    fun applyMode(mode: NotificationMode) {
                        val prevCalls = allowCalls
                        val prevBadges = allowBadges
                        allowCalls = mode.allowCalls
                        allowBadges = mode.allowBadges
                        scope.launch {
                            snackbarHostState.currentSnackbarData?.dismiss()
                            val result = snackbarHostState.showSnackbar(
                                message = "${mode.label} mode applied",
                                actionLabel = "Undo",
                                duration = SnackbarDuration.Short,
                            )
                            if (result == SnackbarResult.ActionPerformed) {
                                allowCalls = prevCalls
                                allowBadges = prevBadges
                            }
                        }
                    }
                    BoxWithConstraints(Modifier.fillMaxWidth()) {
                        if (maxWidth < 312.dp * LocalDensity.current.fontScale) {
                            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                NotificationMode.entries.forEachIndexed { index, mode ->
                                    SegmentedListItem(
                                        colors = ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                                        selected = activeMode == mode,
                                        onClick = { if (activeMode != mode) applyMode(mode) },
                                        shapes = ListItemDefaults.segmentedShapes(index, NotificationMode.entries.size),
                                        leadingContent = { RadioButton(selected = activeMode == mode, onClick = null) },
                                    ) { Text(mode.label) }
                                }
                            }
                        } else {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                            ) {
                                NotificationMode.entries.forEachIndexed { index, mode ->
                                    val shapes = when (index) {
                                        0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                        NotificationMode.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                        else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                                    }
                                    FilledTonalToggleButton(
                                        checked = activeMode == mode,
                                        onCheckedChange = { if (it) applyMode(mode) },
                                        shapes = shapes,
                                        modifier = Modifier
                                            .weight(1f)
                                            .semantics { role = Role.RadioButton },
                                    ) {
                                        Text(mode.label, maxLines = 1)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            item(key = "preferences-group") {
                Column(
                    modifier = Modifier.widthIn(max = 640.dp).fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Text(
                        text = "Alerts & appearance",
                        style = MaterialTheme.typography.titleSmallEmphasized,
                        modifier = Modifier
                            .padding(bottom = 6.dp)
                            .semantics { heading() },
                    )

                    val hasDynamicColor = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                    val count = if (hasDynamicColor) 4 else 3
                    SwitchSettingRow(
                        title = "Allow priority calls",
                        supporting = "Ring immediately for starred contacts",
                        checked = allowCalls,
                        onCheckedChange = {
                            snackbarHostState.currentSnackbarData?.dismiss()
                            allowCalls = it
                        },
                        index = 0,
                        count = count,
                    )
                    SwitchSettingRow(
                        title = "Show unread badges",
                        supporting = "Display dots on navigation items",
                        checked = allowBadges,
                        onCheckedChange = {
                            snackbarHostState.currentSnackbarData?.dismiss()
                            allowBadges = it
                        },
                        index = 1,
                        count = count,
                    )
                    if (hasDynamicColor) {
                        SwitchSettingRow(
                            title = "Dynamic color",
                            supporting = "Match Android wallpaper palette",
                            checked = dynamicColor,
                            onCheckedChange = onDynamicColorChange,
                            index = 2,
                            count = count,
                        )
                    }
                    SegmentedListItem(
                        colors = ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                        onClick = { showScheduleSheet = true },
                        shapes = ListItemDefaults.segmentedShapes(index = count - 1, count = count),
                        supportingContent = { Text(quietWindowLabel) },
                    ) {
                        Text("Quiet schedule", style = MaterialTheme.typography.titleMedium)
                    }
                }
            }
        }
    }

    if (showScheduleSheet) {
        val sheetState = rememberBottomSheetState(
            initialValue = SheetValue.Hidden,
            enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded),
        )
        val scheduleOptions = listOf("22:00 – 07:00", "23:00 – 06:30", "Off")

        ModalBottomSheet(
            onDismissRequest = { showScheduleSheet = false },
            sheetState = sheetState,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 24.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = "Quiet schedule",
                    style = MaterialTheme.typography.headlineSmallEmphasized,
                )
                scheduleOptions.forEachIndexed { index, option ->
                    SegmentedListItem(
                        colors = ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                        selected = quietWindowLabel == option,
                        onClick = {
                            val previous = quietWindowLabel
                            quietWindowLabel = option
                            showScheduleSheet = false
                            scope.launch {
                                snackbarHostState.currentSnackbarData?.dismiss()
                                val result = snackbarHostState.showSnackbar(
                                    message = "Quiet schedule updated to $option",
                                    actionLabel = "Undo",
                                    duration = SnackbarDuration.Short,
                                )
                                if (result == SnackbarResult.ActionPerformed) {
                                    quietWindowLabel = previous
                                }
                            }
                        },
                        shapes = ListItemDefaults.segmentedShapes(
                            index = index,
                            count = scheduleOptions.size,
                        ),
                    ) {
                        Text(option)
                    }
                }
                Spacer(Modifier.height(8.dp))
                Button(
                    onClick = { showScheduleSheet = false },
                    modifier = Modifier.fillMaxWidth(),
                    shapes = ButtonDefaults.shapes(),
                ) {
                    Text("Done")
                }
                Spacer(Modifier.height(16.dp))
            }
        }
    }
}

@Composable
private fun SwitchSettingRow(
    title: String,
    supporting: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    index: Int,
    count: Int,
) {
    // Full-row toggleable with Role.Switch and Switch(onCheckedChange = null) keeps
    // the entire row as a single accessible TalkBack target.
    val rowShapes = ListItemDefaults.segmentedShapes(index = index, count = count)
    SegmentedListItem(
        colors = ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
        shapes = rowShapes,
        modifier = Modifier
            .clip(rowShapes.shape)
            .toggleable(
                value = checked,
                role = Role.Switch,
                onValueChange = onCheckedChange,
            ),
        supportingContent = { Text(supporting) },
        trailingContent = {
            Switch(
                checked = checked,
                onCheckedChange = null,
            )
        },
    ) {
        Text(title, style = MaterialTheme.typography.titleMedium)
    }
}

// Use one owner above the theme. In production, load/save the preference in the app.
@Composable
fun SettingsApp(initialDynamicColor: Boolean = true) {
    var dynamicColor by rememberSaveable { mutableStateOf(initialDynamicColor) }
    AppTheme(dynamicColor = dynamicColor) {
        SettingsScreen(dynamicColor = dynamicColor, onDynamicColorChange = { dynamicColor = it })
    }
}

@Preview(name = "Settings Light", device = Devices.PHONE, showBackground = true)
@Composable
private fun SettingsScreenLightPreview() {
    SettingsApp(initialDynamicColor = false)
}

@Preview(
    name = "Settings Dark",
    device = Devices.PHONE,
    uiMode = Configuration.UI_MODE_NIGHT_YES,
    showBackground = true,
)
@Composable
private fun SettingsScreenDarkPreview() {
    SettingsApp(initialDynamicColor = false)
}
