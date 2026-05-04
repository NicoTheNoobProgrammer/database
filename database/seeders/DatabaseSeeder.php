<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        \App\Models\Department::factory(10)->create()->each(function ($department) {
            $employees = \App\Models\Employee::factory(10)->create(['department_id' => $department->id]);
            
            $projects = \App\Models\Project::factory(3)->create(['department_id' => $department->id]);
            
            foreach ($projects as $project) {
                \App\Models\Task::factory(7)->create([
                    'project_id' => $project->id,
                    'employee_id' => $employees->random()->id
                ]);
            }
        });
    }
}
