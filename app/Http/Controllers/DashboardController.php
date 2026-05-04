<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Employee;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        return response()->json([
            'employees' => Employee::count(),
            'departments' => Department::count(),
            'projects' => Project::count(),
            'tasks' => Task::count(),
        ]);
    }

    public function taskStatus()
    {
        $statuses = Task::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();
            
        return response()->json($statuses);
    }

    public function departmentWorkload()
    {
        $workload = Department::withCount('projects')
            ->having('projects_count', '>', 0)
            ->get(['id', 'name', 'projects_count']);
            
        return response()->json($workload);
    }

    public function activityFeed()
    {
        // Get the 10 most recently updated tasks as our "activity feed"
        $activities = Task::with(['employee', 'project'])
            ->orderBy('updated_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function($task) {
                $employeeName = $task->employee ? "{$task->employee->first_name} {$task->employee->last_name}" : "Unassigned";
                return [
                    'id' => $task->id,
                    'message' => "{$employeeName} updated task '{$task->title}' to {$task->status}",
                    'time' => $task->updated_at->diffForHumans(),
                ];
            });
            
        return response()->json($activities);
    }
}
