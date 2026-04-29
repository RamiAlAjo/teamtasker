<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index()
    {
        return Task::orderBy('created_at', 'desc')->get();
    }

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

    public function destroy(Task $task)
    {
        $task->delete();

        return response()->json(null, 204);
    }
}
