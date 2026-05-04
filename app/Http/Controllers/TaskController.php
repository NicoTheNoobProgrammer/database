<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index()
    {
        return response()->json(Task::with(['project', 'employee'])->latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|string|in:Pending,In Progress,Completed,Blocked',
            'project_id' => 'required|exists:projects,id',
            'employee_id' => 'nullable|exists:employees,id',
        ]);
        
        $task = Task::create($validated);
        return response()->json($task->load(['project', 'employee']), 201);
    }

    public function show($id)
    {
        return response()->json(Task::with(['project', 'employee'])->findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $task = Task::findOrFail($id);
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|string|in:Pending,In Progress,Completed,Blocked',
            'project_id' => 'required|exists:projects,id',
            'employee_id' => 'nullable|exists:employees,id',
        ]);
        
        $task->update($validated);
        return response()->json($task->load(['project', 'employee']));
    }

    public function destroy($id)
    {
        $task = Task::findOrFail($id);
        $task->delete();
        return response()->json(null, 204);
    }
}
