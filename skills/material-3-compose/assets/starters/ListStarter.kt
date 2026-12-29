package {{PACKAGE}}.ui.screens

import android.content.res.Configuration
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Archive
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.ButtonGroup
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.FloatingToolbarDefaults
import androidx.compose.material3.FloatingToolbarDefaults.floatingToolbarVerticalNestedScroll
import androidx.compose.material3.HorizontalFloatingToolbar
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumFlexibleTopAppBar
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.tooling.preview.Devices
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import {{PACKAGE}}.ui.theme.AppTheme

@Immutable
data class CollectionTask(
    val id: String,
    val title: String,
    val category: String,
    val completed: Boolean = false,
)

private enum class TaskFilter(val label: String) {
    All("All"),
    Open("Open"),
    Done("Done"),
}

@Composable
fun ListScreen(modifier: Modifier = Modifier) {
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    var filterIndex by rememberSaveable { mutableIntStateOf(TaskFilter.All.ordinal) }
    var toolbarExpanded by rememberSaveable { mutableStateOf(true) }
    var nextId by rememberSaveable { mutableIntStateOf(5) }
    var tasks by remember {
        mutableStateOf(
            listOf(
                CollectionTask(id = "t1", title = "Audit dark contrast pairs", category = "Theme"),
                CollectionTask(id = "t2", title = "Verify edge-to-edge IME ruler", category = "Layout"),
                CollectionTask(id = "t3", title = "Record tablet screenshot baseline", category = "Testing"),
                CollectionTask(id = "t4", title = "Bundle rounded vector icons", category = "Assets", completed = true),
            ),
        )
    }

    val activeFilter = TaskFilter.entries[filterIndex]
    val visibleTasks = remember(tasks, activeFilter) {
        when (activeFilter) {
            TaskFilter.All -> tasks
            TaskFilter.Open -> tasks.filterNot { it.completed }
            TaskFilter.Done -> tasks.filter { it.completed }
        }
    }

    fun deleteTaskWithUndo(task: CollectionTask) {
        val snapshot = tasks
        tasks = tasks.filterNot { it.id == task.id }
        scope.launch {
            snackbarHostState.currentSnackbarData?.dismiss()
            val result = snackbarHostState.showSnackbar(
                message = "Removed ${task.title}",
                actionLabel = "Undo",
                withDismissAction = true,
                duration = SnackbarDuration.Short,
            )
            if (result == SnackbarResult.ActionPerformed) {
                tasks = snapshot
            }
        }
    }

    Scaffold(
        modifier = modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            MediumFlexibleTopAppBar(
                title = { Text("Checklist") },
                subtitle = { Text("${tasks.count { !it.completed }} remaining") },
                scrollBehavior = scrollBehavior,
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) },
    ) { innerPadding ->
        Box(modifier = Modifier.fillMaxSize()) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .consumeWindowInsets(innerPadding)
                    .floatingToolbarVerticalNestedScroll(
                        expanded = toolbarExpanded,
                        onExpand = { toolbarExpanded = true },
                        onCollapse = { toolbarExpanded = false },
                    ),
                contentPadding = PaddingValues(
                    start = 16.dp,
                    end = 16.dp,
                    top = innerPadding.calculateTopPadding() + 8.dp,
                    bottom = innerPadding.calculateBottomPadding() + 104.dp,
                ),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                item(key = "filter-bar") {
                    ButtonGroup(
                        overflowIndicator = { menuState ->
                            ButtonGroupDefaults.OverflowIndicator(menuState = menuState)
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 14.dp),
                    ) {
                        TaskFilter.entries.forEachIndexed { index, filter ->
                            toggleableItem(
                                checked = filterIndex == index,
                                label = filter.label,
                                weight = 1f,
                                onCheckedChange = { checked ->
                                    if (checked) filterIndex = index
                                },
                            )
                        }
                    }
                }

                if (visibleTasks.isEmpty()) {
                    item(key = "empty") {
                        Text(
                            text = "No tasks in ${activeFilter.label}.",
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(vertical = 24.dp),
                        )
                    }
                } else {
                    itemsIndexed(items = visibleTasks, key = { _, task -> task.id }) { index, task ->
                        SegmentedListItem(
                            checked = task.completed,
                            onCheckedChange = { checked ->
                                tasks = tasks.map {
                                    if (it.id == task.id) it.copy(completed = checked) else it
                                }
                            },
                            shapes = ListItemDefaults.segmentedShapes(
                                index = index,
                                count = visibleTasks.size,
                            ),
                            modifier = Modifier.animateItem(),
                            supportingContent = { Text(task.category) },
                            trailingContent = {
                                IconButton(onClick = { deleteTaskWithUndo(task) }) {
                                    Icon(
                                        imageVector = Icons.Rounded.Delete,
                                        contentDescription = "Delete ${task.title}",
                                    )
                                }
                            },
                        ) {
                            Text(task.title, style = MaterialTheme.typography.titleMedium)
                        }
                    }
                }
            }

            // Use HorizontalFloatingToolbar's built-in FAB slot rather than combining
            // a floating toolbar with a separate FloatingActionButtonMenu.
            HorizontalFloatingToolbar(
                expanded = toolbarExpanded,
                floatingActionButton = {
                    FloatingToolbarDefaults.VibrantFloatingActionButton(
                        onClick = {
                            val id = "t${nextId++}"
                            tasks = listOf(
                                CollectionTask(
                                    id = id,
                                    title = "New task #$id",
                                    category = "Quick add",
                                ),
                            ) + tasks
                        },
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Add,
                            contentDescription = "Add task",
                        )
                    }
                },
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .navigationBarsPadding()
                    .padding(bottom = FloatingToolbarDefaults.ScreenOffset),
                colors = FloatingToolbarDefaults.vibrantFloatingToolbarColors(),
            ) {
                IconButton(
                    onClick = {
                        val snapshot = tasks
                        tasks = tasks.filterNot { it.completed }
                        scope.launch {
                            snackbarHostState.currentSnackbarData?.dismiss()
                            val result = snackbarHostState.showSnackbar(
                                message = "Archived completed tasks",
                                actionLabel = "Undo",
                                duration = SnackbarDuration.Short,
                            )
                            if (result == SnackbarResult.ActionPerformed) {
                                tasks = snapshot
                            }
                        }
                    },
                ) {
                    Icon(Icons.Rounded.Archive, contentDescription = "Archive completed")
                }
                IconButton(
                    onClick = {
                        tasks = tasks.map { it.copy(completed = true) }
                    },
                ) {
                    Icon(Icons.Rounded.Check, contentDescription = "Mark all complete")
                }
                IconButton(
                    onClick = {
                        scope.launch {
                            snackbarHostState.showSnackbar("Copied ${visibleTasks.size} items")
                        }
                    },
                ) {
                    Icon(Icons.Rounded.Share, contentDescription = "Share checklist")
                }
            }
        }
    }
}

@Preview(name = "List Light", device = Devices.PHONE, showBackground = true)
@Composable
private fun ListScreenLightPreview() {
    AppTheme(dynamicColor = false) { ListScreen() }
}

@Preview(
    name = "List Dark",
    device = Devices.PHONE,
    uiMode = Configuration.UI_MODE_NIGHT_YES,
    showBackground = true,
)
@Composable
private fun ListScreenDarkPreview() {
    AppTheme(darkTheme = true, dynamicColor = false) { ListScreen() }
}
