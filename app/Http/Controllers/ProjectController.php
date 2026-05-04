<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index()
    {
        return response()->json(Project::with('department')->latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|string|in:Active,Completed',
            'department_id' => 'required|exists:departments,id',
        ]);
        
        $project = Project::create($validated);
        return response()->json($project->load('department'), 201);
    }

    public function show($id)
    {
        return response()->json(Project::with('department')->findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $project = Project::findOrFail($id);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|string|in:Active,Completed',
            'department_id' => 'required|exists:departments,id',
        ]);
        
        $project->update($validated);
        return response()->json($project->load('department'));
    }

    public function destroy($id)
    {
        $project = Project::findOrFail($id);
        $project->delete();
        return response()->json(null, 204);
    }
}
