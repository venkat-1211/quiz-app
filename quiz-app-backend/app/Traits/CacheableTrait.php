<?php

namespace App\Traits;

use Illuminate\Support\Facades\Cache;

trait CacheableTrait
{
    protected function remember(string $key, $data, int $ttl = 3600)
    {
        return Cache::remember($key, $ttl, function () use ($data) {
            return $data instanceof \Closure ? $data() : $data;
        });
    }

    protected function forget(string $key): bool
    {
        return Cache::forget($key);
    }

    protected function tags(array $tags)
    {
        return Cache::tags($tags);
    }

    protected function clearTags(array $tags): bool
    {
        return Cache::tags($tags)->flush();
    }
}