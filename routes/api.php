<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/dashboard/stats', [\App\Http\Controllers\DashboardController::class, 'stats']);
Route::get('/dashboard/task-status', [\App\Http\Controllers\DashboardController::class, 'taskStatus']);
Route::get('/dashboard/department-workload', [\App\Http\Controllers\DashboardController::class, 'departmentWorkload']);
Route::get('/dashboard/activity-feed', [\App\Http\Controllers\DashboardController::class, 'activityFeed']);

Route::apiResource('departments', \App\Http\Controllers\DepartmentController::class);
Route::apiResource('employees', \App\Http\Controllers\EmployeeController::class);
Route::apiResource('projects', \App\Http\Controllers\ProjectController::class);
Route::apiResource('tasks', \App\Http\Controllers\TaskController::class);
