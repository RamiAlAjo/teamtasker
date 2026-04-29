<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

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
