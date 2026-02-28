<?php
declare(strict_types=1);

namespace App\Repositories;

use Core\System\Models\SiteSetting;
use Illuminate\Support\Collection;

class ThemeRepository implements ThemeRepositoryInterface
{
    public function getSettings(array $keys): Collection
    {
        return SiteSetting::whereIn('key', $keys)
            ->get()
            ->mapWithKeys(fn($s) => [$s->key => $s->value]);
    }

    public function updateSetting(string $key, $value): void
    {
        SiteSetting::updateOrCreate(
            ['key' => $key],
            [
                'value' => $value,
                'group' => 'theme',
                'is_public' => true,
            ]
        );
    }

    public function updateBulk(array $settings): void
    {
        foreach ($settings as $key => $value) {
            $this->updateSetting($key, $value);
        }
    }
}
