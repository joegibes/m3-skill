package {{PACKAGE}}.ui.screens

import android.content.res.Configuration
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.selection.toggleable
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.DoneAll
import androidx.compose.material.icons.rounded.Inbox
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumFlexibleTopAppBar
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Switch
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfoV2
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteItem
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffoldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.tooling.preview.Devices
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.window.core.layout.WindowSizeClass
import {{PACKAGE}}.ui.theme.AppTheme

enum class AppDestination(val label: String, val icon: ImageVector) {
    Inbox("Inbox", Icons.Rounded.Inbox),
    Handled("Handled", Icons.Rounded.DoneAll),
    Settings("Settings", Icons.Rounded.Settings),
}

@Immutable
data class InboxMessage(
    val id: String,
    val sender: String,
    val subject: String,
    val preview: String,
    val body: String,
    val timestamp: String,
    val unread: Boolean = false,
)

private val SampleMessages = listOf(
    InboxMessage(
        id = "m1",
        sender = "Elena Rostova",
        subject = "Design review notes",
        preview = "Updated the typography scale and shape contrast.",
        body = "Updated the typography scale and shape contrast ahead of Thursday's walkthrough. All contrast pairs passed AA and high-contrast checks.",
        timestamp = "09:42",
        unread = true,
    ),
    InboxMessage(
        id = "m2",
        sender = "Build Bot",
        subject = "Release 2.4 verified",
        preview = "Screenshot diffs clean across phone, foldable, and tablet.",
        body = "All screenshot baselines matched across phone, foldable, tablet, and 1.5x font scale configurations with zero regressions.",
        timestamp = "08:15",
    ),
    InboxMessage(
        id = "m3",
        sender = "Marcus Vance",
        subject = "Hardware lab slot",
        preview = "Pixel fold and tablet test units are charged in bay 3.",
        body = "Pixel fold and tablet test units are charged in bay 3 whenever you want to run the Material You dynamic-color switching pass.",
        timestamp = "Yesterday",
    ),
)

@Composable
fun AppScreen(modifier: Modifier = Modifier) {
    var currentDestination by rememberSaveable { mutableStateOf(AppDestination.Inbox) }
    var selectedMessageId by rememberSaveable { mutableStateOf<String?>(null) }

    var handled by rememberSaveable { mutableStateOf(arrayListOf<String>()) }
    var showPreviews by rememberSaveable { mutableStateOf(true) }
    val adaptiveInfo = currentWindowAdaptiveInfoV2()
    val suiteType = NavigationSuiteScaffoldDefaults.navigationSuiteType(adaptiveInfo)
    val windowSizeClass = adaptiveInfo.windowSizeClass
    val isExpanded = windowSizeClass.isWidthAtLeastBreakpoint(
        WindowSizeClass.WIDTH_DP_EXPANDED_LOWER_BOUND,
    )

    val inbox = currentDestination == AppDestination.Inbox
    val messages = SampleMessages.filter { (it.id !in handled) == inbox }
    val moveMessage: (String) -> Unit = { id ->
        handled = ArrayList(if (inbox) handled + id else handled - id)
        selectedMessageId = null
    }
    val activeMessage = messages.firstOrNull { it.id == selectedMessageId }

    // On single-pane layouts, Back closes the open detail screen back to the list.
    BackHandler(enabled = !isExpanded && selectedMessageId != null) {
        selectedMessageId = null
    }

    NavigationSuiteScaffold(
        modifier = modifier,
        navigationSuiteType = suiteType,
        navigationItems = {
            AppDestination.entries.forEach { destination ->
                NavigationSuiteItem(
                    navigationSuiteType = suiteType,
                    selected = destination == currentDestination,
                    onClick = {
                        currentDestination = destination
                        selectedMessageId = null
                    },
                    icon = { Icon(destination.icon, contentDescription = null) },
                    label = { Text(destination.label) },
                )
            }
        },
    ) {
        // Insets are applied inside each screen's Scaffold, never on NavigationSuiteScaffold.
        if (currentDestination == AppDestination.Settings) {
            Scaffold(topBar = { TopAppBar(title = { Text("Settings") }) }) { padding ->
                Column(Modifier.padding(padding).verticalScroll(rememberScrollState()).padding(16.dp)) {
                    SegmentedListItem(
                        colors = ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                        shapes = ListItemDefaults.segmentedShapes(0, 1),
                        modifier = Modifier.toggleable(showPreviews, role = Role.Switch) { showPreviews = it },
                        trailingContent = { Switch(checked = showPreviews, onCheckedChange = null) },
                    ) { Text("Show message previews") }
                }
            }
        } else if (isExpanded) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(24.dp),
            ) {
                Box(modifier = Modifier.weight(0.45f).fillMaxHeight()) {
                    MessageListPane(
                        title = currentDestination.label,
                        messages = messages,
                        showPreviews = showPreviews,
                        selectedId = selectedMessageId,
                        onSelect = { selectedMessageId = it },
                    )
                }
                Box(modifier = Modifier.weight(0.55f).fillMaxHeight()) {
                    MessageDetailPane(
                        message = activeMessage,
                        inbox = inbox,
                        onMove = moveMessage,
                        showBack = false,
                        onBack = { selectedMessageId = null },
                    )
                }
            }
        } else if (activeMessage != null) {
            MessageDetailPane(
                message = activeMessage,
                inbox = inbox,
                onMove = moveMessage,
                showBack = true,
                onBack = { selectedMessageId = null },
            )
        } else {
            MessageListPane(
                title = currentDestination.label,
                messages = messages,
                showPreviews = showPreviews,
                selectedId = selectedMessageId,
                onSelect = { selectedMessageId = it },
            )
        }
    }
}

@Composable
private fun MessageListPane(
    title: String,
    messages: List<InboxMessage>,
    showPreviews: Boolean,
    selectedId: String?,
    onSelect: (String) -> Unit,
) {
    val layoutDirection = LocalLayoutDirection.current
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()

    Scaffold(
        modifier = Modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            MediumFlexibleTopAppBar(
                title = { Text(title) },
                scrollBehavior = scrollBehavior,
            )
        },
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
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            if (messages.isEmpty()) {
                item { Text("No messages here", modifier = Modifier.padding(16.dp)) }
            }
            itemsIndexed(items = messages, key = { _, item -> item.id }) { index, item ->
                SegmentedListItem(
                    colors = ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                    selected = item.id == selectedId,
                    onClick = { onSelect(item.id) },
                    shapes = ListItemDefaults.segmentedShapes(index = index, count = messages.size),
                    overlineContent = { Text(item.sender) },
                    supportingContent = if (showPreviews) { { Text(item.preview) } } else null,
                    trailingContent = {
                        Text(
                            text = item.timestamp,
                            style = MaterialTheme.typography.labelMedium,
                        )
                    },
                ) {
                    Text(
                        text = item.subject,
                        style = if (item.unread) {
                            MaterialTheme.typography.titleMediumEmphasized
                        } else {
                            MaterialTheme.typography.titleMedium
                        },
                    )
                }
            }
        }
    }
}

@Composable
private fun MessageDetailPane(
    message: InboxMessage?,
    inbox: Boolean,
    onMove: (String) -> Unit,
    showBack: Boolean,
    onBack: () -> Unit,
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Message") },
                navigationIcon = {
                    if (showBack) {
                        IconButton(onClick = onBack) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                                contentDescription = "Back to list",
                            )
                        }
                    }
                },
            )
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .consumeWindowInsets(innerPadding)
                .padding(24.dp),
            contentAlignment = if (message == null) Alignment.Center else Alignment.TopStart,
        ) {
            if (message == null) {
                Text(
                    text = "Select an item to read its details",
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            } else {
                Surface(
                    modifier = Modifier.widthIn(max = 640.dp).fillMaxWidth(),
                    shape = MaterialTheme.shapes.extraLarge,
                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                ) {
                    Column(
                        modifier = Modifier.verticalScroll(rememberScrollState()).padding(24.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Text(
                            text = message.sender,
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary,
                        )
                        Text(
                            text = message.subject,
                            style = MaterialTheme.typography.headlineSmallEmphasized,
                        )
                        Text(
                            text = message.body,
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Spacer(Modifier.height(8.dp))
                        Button(
                            onClick = { onMove(message.id) },
                            shapes = ButtonDefaults.shapes(),
                        ) {
                            Text(if (inbox) "Mark as handled" else "Move to inbox")
                        }
                    }
                }
            }
        }
    }
}

@Preview(name = "Phone Light", device = Devices.PHONE, showBackground = true)
@Composable
private fun AppScreenPhonePreview() {
    AppTheme(dynamicColor = false) { AppScreen() }
}

@Preview(
    name = "Phone Dark",
    device = Devices.PHONE,
    uiMode = Configuration.UI_MODE_NIGHT_YES,
    showBackground = true,
)
@Composable
private fun AppScreenDarkPreview() {
    AppTheme(darkTheme = true, dynamicColor = false) { AppScreen() }
}

@Preview(name = "Tablet Expanded", device = Devices.TABLET, showBackground = true)
@Composable
private fun AppScreenTabletPreview() {
    AppTheme(dynamicColor = false) { AppScreen() }
}
