<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait FilterableTrait
{
    public function scopeApplyFilters(Builder $query, array $filters): Builder
    {
        foreach ($filters as $key => $value) {
            if (method_exists($this, 'filter' . studly_case($key))) {
                $this->{'filter' . studly_case($key)}($query, $value);
            } elseif ($this->isFilterable($key)) {
                $query->where($key, $value);
            }
        }

        return $query;
    }

    protected function isFilterable(string $field): bool
    {
        return in_array($field, $this->filterable ?? []);
    }
}