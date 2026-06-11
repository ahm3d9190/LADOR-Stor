<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'order_id',
        'payment_method',
        'transaction_reference',
        'payment_proof_image',
        'status' // Pending, Approved, Rejected
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
