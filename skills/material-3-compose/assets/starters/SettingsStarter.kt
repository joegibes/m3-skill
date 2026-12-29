package {{PACKAGE}}.ui.screens

import android.content.res.Configuration
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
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
import androidx.compose.material3.ButtonGroup
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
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
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.tooling.preview.Devices
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import {{PACKAGE}}.ui.theme.AppTheme

private enum class NotificationMode(
    val label: String,
    val summary: String,
    val allowCalls: Boolean,
    val allowBadges: Boolean,
) {
    Standard("Standard", "All alerts and badges enabled", allowCalls = true, allowBadges = true),
    Focus("Focus", "Calls allowed, badges silenced", allowCalls = true, allowBadges = false),
    Quiet("Quiet", "All alerts paused until resumed", allowCalls = false, allowBadges = false),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    dynamicColor: Boolean = true,
    onDynamicColorChange: (Boolean) -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    var modeIndex by rememberSaveable { mutableIntStateOf(NotificationMode.Standard.ordinal) }
    var allowCalls by rememberSaveable { mutableStateOf(true) }
    var allowBadges by rememberSaveable { mutableStateOf(true) }
    var dynamicColorEnabled by rememberSaveable(dynamicColor) { mutableStateOf(dynamicColor) }
    var showScheduleSheet by rememberSaveable { mutableStateOf(false) }
    var quietWindowLabel by rememberSaveable { mutableStateOf("22:00 – 07:00") }

    val activeMode = NotificationMode.entries[modeIndex]
    val alertSummary = when {
        !allowCalls && !allowBadges -> "Silenced — no sounds or badges"
        allowCalls && !allowBadges -> "Calls only — badges hidden"
        allowCalls && allowBadges -> "All alerts active"
        else -> "Badges only — calls silenced"
    }
    val paletteSummary = if (dynamicColorEnabled) "Wallpaper palette" else "Brand palette"
    val statusDescription = "$alertSummary · $paletteSummary"

    Scaffold(
        modifier = modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            MediumFlexibleTopAppBar(
                title = { Text("Settings") },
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
                start = 16.dp,
                end = 16.dp,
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
                            text = activeMode.label,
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
                    ButtonGroup(
                        overflowIndicator = { menuState ->
                            ButtonGroupDefaults.OverflowIndicator(menuState = menuState)
                        },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        NotificationMode.entries.forEachIndexed { index, mode ->
                            toggleableItem(
                                checked = modeIndex == index,
                                label = mode.label,
                                weight = 1f,
                                onCheckedChange = { checked ->
                                    if (checked) {
                                        val prevMode = modeIndex
                                        val prevCalls = allowCalls
                                        val prevBadges = allowBadges
                                        modeIndex = index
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
                                                modeIndex = prevMode
                                                allowCalls = prevCalls
                                                allowBadges = prevBadges
                                            }
                                        }
                                    }
                                },
                            )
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

                    SwitchSettingRow(
                        title = "Allow priority calls",
                        supporting = "Ring immediately for starred contacts",
                        checked = allowCalls,
                        onCheckedChange = { allowCalls = it },
                        index = 0,
                        count = 4,
                    )
                    SwitchSettingRow(
                        title = "Show unread badges",
                        supporting = "Display dots on navigation items",
                        checked = allowBadges,
                        onCheckedChange = { allowBadges = it },
                        index = 1,
                        count = 4,
                    )
                    SwitchSettingRow(
                        title = "Dynamic color",
                        supporting = "Match Android wallpaper palette",
                        checked = dynamicColorEnabled,
                        onCheckedChange = { enabled ->
                            dynamicColorEnabled = enabled
                            onDynamicColorChange(enabled)
                        },
                        index = 2,
                        count = 4,
                    )
                    SegmentedListItem(
                        onClick = { showScheduleSheet = true },
                        shapes = ListItemDefaults.segmentedShapes(index = 3, count = 4),
                        supportingContent = { Text(quietWindowLabel) },
                    ) {
                        Text("Quiet schedule", style = MaterialTheme.typography.titleMedium)
                    }
                }
            }
        }
    }

    if (showScheduleSheet) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        val scheduleOptions = listOf("22:00 – 07:00", "23:00 – 06:30", "Off")

        ModalBottomSheet(
            onDismissRequest = { showScheduleSheet = false },
            sheetState = sheetState,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = "Quiet schedule",
                    style = MaterialTheme.typography.headlineSmallEmphasized,
                )
                scheduleOptions.forEachIndexed { index, option ->
                    SegmentedListItem(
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

@Preview(name = "Settings Light", device = Devices.PHONE, showBackground = true)
@Composable
private fun SettingsScreenLightPreview() {
    AppTheme(dynamicColor = false) { SettingsScreen() }
}

@Preview(
    name = "Settings Dark",
    device = Devices.PHONE,
    uiMode = Configuration.UI_MODE_NIGHT_YES,
    showBackground = true,
)
@Composable
private fun SettingsScreenDarkPreview() {
    AppTheme(darkTheme = true, dynamicColor = false) { SettingsScreen() }
}
