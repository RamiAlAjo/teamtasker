<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Task Model - Represents a task in the TeamTasker application
 *
 * This model handles task data including title, description, status, priority,
 * assignees, due dates, tags, subtasks, and other task-related attributes.
 * Uses Laravel's Eloquent ORM for database interactions.
 */
class Task extends Model
{
    use HasFactory;

    // Mass assignable attributes - defines which fields can be set via mass assignment
    protected $fillable = [
        'title',
        'description',
        'status',
        'priority',
        'assignees',
        'due_date',
        'tags',
        'subtasks',
        'attachments',
        'comments',
        'time_entries',
        'total_time_spent',
        'is_starred',
        'is_recurring',
        'recurring_pattern',
        'dependencies',
    ];

    // Attribute casting - automatically converts database values to appropriate PHP types
    // Arrays are JSON decoded, booleans are cast properly, dates are formatted
    protected $casts = [
        'assignees' => 'array',
        'tags' => 'array',
        'subtasks' => 'array',
        'attachments' => 'array',
        'comments' => 'array',
        'time_entries' => 'array',
        'dependencies' => 'array',
        'is_starred' => 'boolean',
        'is_recurring' => 'boolean',
        'due_date' => 'date:Y-m-d',
    ];
}
