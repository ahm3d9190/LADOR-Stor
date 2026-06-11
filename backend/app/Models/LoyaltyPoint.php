<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LoyaltyPoint extends Model
{
    protected $fillable = [
        'user_id',
        'points_balance',
        'tier'
    ];

    protected $casts = [
        'points_balance' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Recalculate loyalty tier based on balance.
     */
    public function recalculateTier(): void
    {
        if ($this->points_balance >= 1000) {
            $this->tier = 'Platinum';
        } elseif ($this->points_balance >= 500) {
            $this->tier = 'Gold';
        } else {
            $this->tier = 'Silver';
        }
        $this->save();
    }
}
