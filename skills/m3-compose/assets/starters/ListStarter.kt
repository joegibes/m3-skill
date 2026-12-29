package {{PACKAGE}}.ui.screens

import android.animation.ValueAnimator
import android.content.res.Configuration
import android.os.Build
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.SortByAlpha
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.FilledTonalToggleButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingToolbarDefaults
import androidx.compose.material3.FloatingToolbarDefaults.floatingToolbarVerticalNestedScroll
import androidx.compose.material3.HorizontalFloatingToolbar
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearWavyProgressIndicator
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumFlexibleTopAppBar
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.SheetValue
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.material3.toShape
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
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Devices
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import {{PACKAGE}}.ui.theme.AppTheme
import {{PACKAGE}}.ui.theme.TabularNumbers

@Immutable
data class CollectionTask(
    val id: String,
    val title: String,
    val category: String,
    val dueBucket: DueBucket = DueBucket.Today,
    val dueLabel: String = "Today",
    val priority: TaskPriority = TaskPriority.Normal,
    val completed: Boolean = false,
) : java.io.Serializable

enum class DueBucket(val heading: String) {
    Today("Due today"),
    Upcoming("Upcoming"),
}

enum class TaskPriority(val label: String) {
    Low("Low"),
    Normal("Normal"),
    High("High"),
}

private enum class TaskFilter(val label: String) {
    All("All"),
    Open("Open"),
    Done("Done"),
}

private val DefaultCategories = listOf("Work", "Home", "Errands", "Personal")

@OptIn(
    ExperimentalMaterial3Api::class,
    ExperimentalMaterial3ExpressiveApi::class,
    ExperimentalLayoutApi::class,
)
@Composable
fun ListScreen(modifier: Modifier = Modifier) {
    val layoutDirection = LocalLayoutDirection.current
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    var filterIndex by rememberSaveable { mutableIntStateOf(TaskFilter.All.ordinal) }
    var toolbarExpanded by rememberSaveable { mutableStateOf(true) }
    var menuExpanded by rememberSaveable { mutableStateOf(false) }
    var nextId by rememberSaveable { mutableIntStateOf(6) }
    var alphabetical by rememberSaveable { mutableStateOf(false) }
    var editingTaskId by rememberSaveable { mutableStateOf<String?>(null) }
    var creatingNew by rememberSaveable { mutableStateOf(false) }

    // Small demo state only. Move real collections into a ViewModel + persistent repository.
    var tasks by rememberSaveable {
        mutableStateOf(
            arrayListOf(
                CollectionTask(
                    id = "t1",
                    title = "Audit dark contrast pairs",
                    category = "Work",
                    dueBucket = DueBucket.Today,
                    dueLabel = "Today · 2 PM",
                    priority = TaskPriority.High,
                ),
                CollectionTask(
                    id = "t2",
                    title = "Verify edge-to-edge IME ruler",
                    category = "Work",
                    dueBucket = DueBucket.Today,
                    dueLabel = "Today · 4 PM",
                ),
                CollectionTask(
                    id = "t3",
                    title = "Pick up espresso beans",
                    category = "Errands",
                    dueBucket = DueBucket.Today,
                    dueLabel = "Tonight",
                ),
                CollectionTask(
                    id = "t4",
                    title = "Record tablet screenshot baseline",
                    category = "Work",
                    dueBucket = DueBucket.Upcoming,
                    dueLabel = "Tomorrow",
                ),
                CollectionTask(
                    id = "t5",
                    title = "Bundle rounded vector icons",
                    category = "Personal",
                    dueBucket = DueBucket.Upcoming,
                    dueLabel = "Done",
                    completed = true,
                ),
            ),
        )
    }

    val activeFilter = TaskFilter.entries[filterIndex]
    val completedCount = tasks.count { it.completed }
    val openCount = tasks.size - completedCount
    val highOpenCount = tasks.count { !it.completed && it.priority == TaskPriority.High }
    val progress = if (tasks.isEmpty()) 0f else completedCount.toFloat() / tasks.size.toFloat()
    val animatorsEnabled = Build.VERSION.SDK_INT < Build.VERSION_CODES.O || ValueAnimator.areAnimatorsEnabled()

    val visibleTasks = remember(tasks, activeFilter, alphabetical) {
        val filtered = when (activeFilter) {
            TaskFilter.All -> tasks
            TaskFilter.Open -> tasks.filterNot { it.completed }
            TaskFilter.Done -> tasks.filter { it.completed }
        }
        if (alphabetical) filtered.sortedBy { it.title.lowercase() } else filtered
    }
    val todayTasks = remember(visibleTasks) { visibleTasks.filter { it.dueBucket == DueBucket.Today } }
    val upcomingTasks = remember(visibleTasks) { visibleTasks.filter { it.dueBucket == DueBucket.Upcoming } }

    fun updateWithUndo(updated: List<CollectionTask>, message: String) {
        val previous = tasks
        tasks = ArrayList(updated)
        scope.launch {
            snackbarHostState.currentSnackbarData?.dismiss()
            val result = snackbarHostState.showSnackbar(
                message = message,
                actionLabel = "Undo",
                withDismissAction = true,
                duration = SnackbarDuration.Short,
            )
            if (result == SnackbarResult.ActionPerformed) {
                tasks = previous
            }
        }
    }

    fun removeWithUndo(removed: List<CollectionTask>, message: String) {
        val ids = removed.map { it.id }.toSet()
        val order = tasks.withIndex().associate { (index, task) -> task.id to index }
        tasks = ArrayList(tasks.filterNot { it.id in ids })
        scope.launch {
            snackbarHostState.currentSnackbarData?.dismiss()
            val result = snackbarHostState.showSnackbar(
                message = message,
                actionLabel = "Undo",
                withDismissAction = true,
                duration = SnackbarDuration.Short,
            )
            if (result == SnackbarResult.ActionPerformed) {
                // Keep newly added tasks at the front; restore removed IDs in their prior order.
                tasks = ArrayList((tasks + removed).sortedBy { order[it.id] ?: -1 })
            }
        }
    }

    Scaffold(
        modifier = modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            MediumFlexibleTopAppBar(
                title = {
                    Text(
                        text = "Tasks",
                        style = MaterialTheme.typography.headlineSmallEmphasized,
                    )
                },
                actions = {
                    Box {
                        IconButton(onClick = { menuExpanded = true }) {
                            Icon(Icons.Rounded.MoreVert, contentDescription = "More task actions")
                        }
                        DropdownMenu(
                            expanded = menuExpanded,
                            onDismissRequest = { menuExpanded = false },
                        ) {
                            DropdownMenuItem(
                                text = { Text("Mark $openCount open done") },
                                enabled = openCount > 0,
                                onClick = {
                                    menuExpanded = false
                                    updateWithUndo(
                                        updated = tasks.map { it.copy(completed = true) },
                                        message = "Marked $openCount tasks done",
                                    )
                                },
                            )
                            DropdownMenuItem(
                                text = { Text("Clear $completedCount completed") },
                                enabled = completedCount > 0,
                                onClick = {
                                    menuExpanded = false
                                    removeWithUndo(
                                        removed = tasks.filter { it.completed },
                                        message = "Cleared $completedCount completed",
                                    )
                                },
                            )
                        }
                    }
                },
                scrollBehavior = scrollBehavior,
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState, Modifier.padding(bottom = 96.dp)) },
    ) { innerPadding ->
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
            LazyColumn(
                modifier = Modifier
                    .widthIn(max = 672.dp)
                    .fillMaxSize()
                    .consumeWindowInsets(innerPadding)
                    .floatingToolbarVerticalNestedScroll(
                        expanded = toolbarExpanded,
                        onExpand = { toolbarExpanded = true },
                        onCollapse = { toolbarExpanded = false },
                    ),
                contentPadding = PaddingValues(
                    start = innerPadding.calculateStartPadding(layoutDirection) + 16.dp,
                    end = innerPadding.calculateEndPadding(layoutDirection) + 16.dp,
                    top = innerPadding.calculateTopPadding() + 8.dp,
                    bottom = innerPadding.calculateBottomPadding() + 104.dp,
                ),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                item(key = "hero") {
                    val badgeShape = MaterialShapes.Cookie9Sided.toShape()
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 14.dp),
                        shape = MaterialTheme.shapes.extraLargeIncreased,
                        color = MaterialTheme.colorScheme.primaryContainer,
                        contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                    ) {
                        Column(
                            modifier = Modifier.padding(20.dp),
                            verticalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(
                                        text = "$openCount remaining",
                                        style = MaterialTheme.typography.headlineSmallEmphasized.copy(
                                            fontFeatureSettings = TabularNumbers,
                                        ),
                                    )
                                    Text(
                                        text = if (highOpenCount == 0) "No urgent items" else "$highOpenCount high priority",
                                        style = MaterialTheme.typography.bodyMedium,
                                    )
                                }
                                Surface(
                                    modifier = Modifier.size(56.dp),
                                    shape = badgeShape,
                                    color = MaterialTheme.colorScheme.primary,
                                    contentColor = MaterialTheme.colorScheme.onPrimary,
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(
                                            text = "$completedCount/${tasks.size}",
                                            style = MaterialTheme.typography.labelLargeEmphasized.copy(
                                                fontFeatureSettings = TabularNumbers,
                                            ),
                                        )
                                    }
                                }
                            }
                            LinearWavyProgressIndicator(
                                progress = { progress },
                                modifier = Modifier.fillMaxWidth(),
                                amplitude = { if (animatorsEnabled && progress in 0.01f..0.99f) 1f else 0f },
                            )
                        }
                    }
                }

                item(key = "filter-bar") {
                    // Connected button group (replaces legacy SingleChoiceSegmentedButtonRow).
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 14.dp),
                        horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                    ) {
                        TaskFilter.entries.forEachIndexed { index, filter ->
                            val count = when (filter) {
                                TaskFilter.All -> tasks.size
                                TaskFilter.Open -> openCount
                                TaskFilter.Done -> completedCount
                            }
                            val shapes = when (index) {
                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                TaskFilter.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                            }
                            FilledTonalToggleButton(
                                checked = filterIndex == index,
                                onCheckedChange = { checked -> if (checked) filterIndex = index },
                                shapes = shapes,
                                modifier = Modifier
                                    .weight(1f)
                                    .semantics { role = Role.RadioButton },
                            ) {
                                Text(
                                    text = "${filter.label} · $count",
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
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
                    val sections = listOf(
                        DueBucket.Today to todayTasks,
                        DueBucket.Upcoming to upcomingTasks,
                    ).filter { it.second.isNotEmpty() }

                    sections.forEach { (bucket, sectionTasks) ->
                        item(key = "heading-${bucket.name}") {
                            Text(
                                text = bucket.heading,
                                style = MaterialTheme.typography.titleSmallEmphasized,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier
                                    .padding(top = 10.dp, bottom = 6.dp)
                                    .semantics { heading() },
                            )
                        }
                        itemsIndexed(items = sectionTasks, key = { _, task -> task.id }) { index, task ->
                            // Interactive SegmentedListItem(onClick) keeps press morphing while
                            // Checkbox remains an independent 48dp touch target.
                            SegmentedListItem(
                                colors = ListItemDefaults.segmentedColors(
                                    containerColor = MaterialTheme.colorScheme.surfaceContainer,
                                ),
                                onClick = {
                                    creatingNew = false
                                    editingTaskId = task.id
                                },
                                shapes = ListItemDefaults.segmentedShapes(
                                    index = index,
                                    count = sectionTasks.size,
                                ),
                                modifier = Modifier.animateItem(),
                                leadingContent = {
                                    Checkbox(
                                        checked = task.completed,
                                        onCheckedChange = { checked ->
                                            tasks = ArrayList(tasks.map {
                                                if (it.id == task.id) it.copy(completed = checked) else it
                                            })
                                        },
                                    )
                                },
                                supportingContent = {
                                    Text(
                                        text = "${task.category} · ${task.dueLabel}",
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                },
                                trailingContent = if (task.priority == TaskPriority.High && !task.completed) {
                                    {
                                        Surface(
                                            shape = MaterialTheme.shapes.small,
                                            color = MaterialTheme.colorScheme.tertiaryContainer,
                                            contentColor = MaterialTheme.colorScheme.onTertiaryContainer,
                                        ) {
                                            Text(
                                                text = "High",
                                                style = MaterialTheme.typography.labelMediumEmphasized,
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                            )
                                        }
                                    }
                                } else {
                                    null
                                },
                            ) {
                                Text(
                                    text = task.title,
                                    style = MaterialTheme.typography.titleMedium,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                    textDecoration = if (task.completed) TextDecoration.LineThrough else null,
                                )
                            }
                        }
                    }
                }
            }

            // Pair a hero-led screen with the standard floating toolbar so controls stay quiet
            // beside the focal progress card.
            HorizontalFloatingToolbar(
                expanded = toolbarExpanded,
                floatingActionButton = {
                    FloatingToolbarDefaults.StandardFloatingActionButton(
                        onClick = {
                            editingTaskId = null
                            creatingNew = true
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
                colors = FloatingToolbarDefaults.standardFloatingToolbarColors(),
            ) {
                IconButton(onClick = { alphabetical = !alphabetical }) {
                    Icon(
                        imageVector = if (alphabetical) Icons.Rounded.Schedule else Icons.Rounded.SortByAlpha,
                        contentDescription = if (alphabetical) "Sort by schedule" else "Sort by name",
                    )
                }
                IconButton(
                    enabled = completedCount > 0,
                    onClick = {
                        removeWithUndo(
                            removed = tasks.filter { it.completed },
                            message = "Cleared $completedCount completed",
                        )
                    },
                ) {
                    Icon(Icons.Rounded.Delete, contentDescription = "Clear completed tasks")
                }
            }
        }
    }

    val editingTask = tasks.firstOrNull { it.id == editingTaskId }
    if (creatingNew || editingTask != null) {
        val sheetState = rememberBottomSheetState(
            initialValue = SheetValue.Hidden,
            enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded),
        )
        val titleState = rememberTextFieldState(initialText = editingTask?.title.orEmpty())
        var selectedPriority by rememberSaveable(editingTask?.id, creatingNew) {
            mutableStateOf(editingTask?.priority ?: TaskPriority.Normal)
        }
        var selectedCategory by rememberSaveable(editingTask?.id, creatingNew) {
            mutableStateOf(editingTask?.category ?: DefaultCategories.first())
        }
        var titleError by rememberSaveable(editingTask?.id, creatingNew) { mutableStateOf(false) }

        ModalBottomSheet(
            onDismissRequest = {
                creatingNew = false
                editingTaskId = null
            },
            sheetState = sheetState,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 24.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = if (editingTask == null) "New task" else "Edit task",
                        style = MaterialTheme.typography.headlineSmallEmphasized,
                    )
                    if (editingTask != null) {
                        TextButton(
                            onClick = {
                                editingTaskId = null
                                removeWithUndo(listOf(editingTask), "Task removed")
                            },
                        ) {
                            Text("Delete")
                        }
                    }
                }

                OutlinedTextField(
                    state = titleState,
                    label = { Text("Task name") },
                    isError = titleError,
                    supportingText = if (titleError) {
                        { Text("Enter a task title") }
                    } else {
                        null
                    },
                    lineLimits = TextFieldLineLimits.SingleLine,
                    modifier = Modifier.fillMaxWidth(),
                )

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Priority", style = MaterialTheme.typography.titleSmallEmphasized)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                    ) {
                        TaskPriority.entries.forEachIndexed { index, priority ->
                            val shapes = when (index) {
                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                TaskPriority.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                            }
                            FilledTonalToggleButton(
                                checked = selectedPriority == priority,
                                onCheckedChange = { checked -> if (checked) selectedPriority = priority },
                                shapes = shapes,
                                modifier = Modifier
                                    .weight(1f)
                                    .semantics { role = Role.RadioButton },
                            ) {
                                Text(priority.label, maxLines = 1)
                            }
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Category", style = MaterialTheme.typography.titleSmallEmphasized)
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        DefaultCategories.forEach { category ->
                            FilterChip(
                                selected = selectedCategory == category,
                                onClick = { selectedCategory = category },
                                label = { Text(category) },
                            )
                        }
                    }
                }

                Button(
                    onClick = {
                        val trimmed = titleState.text.toString().trim()
                        if (trimmed.isEmpty()) {
                            titleError = true
                            return@Button
                        }
                        if (editingTask == null) {
                            tasks = ArrayList(
                                listOf(
                                    CollectionTask(
                                        id = "t${nextId++}",
                                        title = trimmed,
                                        category = selectedCategory,
                                        priority = selectedPriority,
                                    ),
                                ) + tasks,
                            )
                            if (activeFilter == TaskFilter.Done) filterIndex = TaskFilter.Open.ordinal
                        } else {
                            tasks = ArrayList(
                                tasks.map {
                                    if (it.id == editingTask.id) {
                                        it.copy(
                                            title = trimmed,
                                            category = selectedCategory,
                                            priority = selectedPriority,
                                        )
                                    } else {
                                        it
                                    }
                                },
                            )
                        }
                        creatingNew = false
                        editingTaskId = null
                    },
                    modifier = Modifier.fillMaxWidth(),
                    shapes = ButtonDefaults.shapes(),
                ) {
                    Text(if (editingTask == null) "Add task" else "Save changes")
                }
                Spacer(Modifier.height(16.dp))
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
