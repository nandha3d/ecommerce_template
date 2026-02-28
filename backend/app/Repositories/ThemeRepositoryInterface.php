<?php
declare(strict_types=1);

namespace App\Repositories;

use Illuminate\Support\Collection;

interface ThemeRepositoryInterface
{
    public function getSettings(array $keys): Collection;
    public function updateSetting(string $key, $value): void;
    public function updateBulk(array $settings): void;
}
