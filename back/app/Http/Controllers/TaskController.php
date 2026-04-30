<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

/**
 * TaskController - Handles CRUD operations for tasks in TeamTasker
 *
 * This controller provides API endpoints for:
 * - Listing all tasks (index)
 * - Creating new tasks (store)
 * - Updating existing tasks (update)
 * - Deleting tasks (destroy)
 *
 * All endpoints are protected by Sanctum authentication middleware.
 */
class TaskController extends Controller
{
    /**
     * Get all tasks ordered by creation date (newest first)
     *
     * @return \Illuminate\Http\JsonResponse Collection of all tasks
     */
    public function index()
    {
        return Task::orderBy('created_at', 'desc')->get();
    }

    /**
     * Create a new task
     *
     * Validates input data and creates a new task with default values
     * for optional boolean fields. Returns the created task with 201 status.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\JsonResponse The created task
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|in:todo,in-progress,review,done',
            'priority' => 'required|in:low,medium,high,urgent',
            'assignees' => 'nullable|array',
            'due_date' => 'nullable|date_format:Y-m-d',
            'tags' => 'nullable|array',
            'subtasks' => 'nullable|array',
            'attachments' => 'nullable|array',
            'comments' => 'nullable|array',
            'time_entries' => 'nullable|array',
            'total_time_spent' => 'nullable|integer',
            'is_starred' => 'nullable|boolean',
            'is_recurring' => 'nullable|boolean',
            'recurring_pattern' => 'nullable|string',
            'dependencies' => 'nullable|array',
        ]);

        $task = Task::create(array_merge([
            'total_time_spent' => 0,
            'is_starred' => false,
            'is_recurring' => false,
        ], $data));

        return response()->json($task, 201);
    }

    /**
     * Update an existing task
     *
     * Validates partial input data (using 'sometimes' validation) and updates
     * only the provided fields. Returns the updated task.
     *
     * @param \Illuminate\Http\Request $request
     * @param \App\Models\Task $task The task instance to update
     * @return \Illuminate\Http\JsonResponse The updated task
     */
    public function update(Request $request, Task $task)
    {
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'status' => 'sometimes|required|in:todo,in-progress,review,done',
            'priority' => 'sometimes|required|in:low,medium,high,urgent',
            'assignees' => 'sometimes|nullable|array',
            'due_date' => 'sometimes|nullable|date_format:Y-m-d',
            'tags' => 'sometimes|nullable|array',
            'subtasks' => 'sometimes|nullable|array',
            'attachments' => 'sometimes|nullable|array',
            'comments' => 'sometimes|nullable|array',
            'time_entries' => 'sometimes|nullable|array',
            'total_time_spent' => 'sometimes|nullable|integer',
            'is_starred' => 'sometimes|nullable|boolean',
            'is_recurring' => 'sometimes|nullable|boolean',
            'recurring_pattern' => 'sometimes|nullable|string',
            'dependencies' => 'sometimes|nullable|array',
        ]);

        $task->update($data);

        return response()->json($task);
    }

    /**
     * Delete a task
     *
     * Permanently removes a task from the database.
     * Returns 204 No Content status on successful deletion.
     *
     * @param \App\Models\Task $task The task instance to delete
     * @return \Illuminate\Http\JsonResponse Empty response with 204 status
     */
    public function destroy(Task $task)
    {
        $task->delete();

        return response()->json(null, 204);
    }
}
