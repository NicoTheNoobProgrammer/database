<?php

namespace Database\Factories;

use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => ucfirst($this->faker->word()) . ' Project',
            'description' => $this->faker->sentence(),
            'status' => $this->faker->randomElement(['Active', 'Completed']),
            'department_id' => \App\Models\Department::factory(),
        ];
    }
}
