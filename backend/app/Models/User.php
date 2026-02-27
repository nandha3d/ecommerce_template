<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'first_name',
        'last_name',
        'email',
        'password',
        'phone',
        'avatar',
        'role',
        'date_of_birth',
        'gender',
        'bio',
        'company',
        'website',
        'timezone',
        'locale',
        'is_active',
        'is_email_verified',
        'last_login_at',
        'last_login_ip',
        'password_changed_at',
        'email_verified_at',
        'modules',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'modules' => 'array',
    ];

    /**
     * Get the identifier for JWT.
     */
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    /**
     * Return custom claims for JWT.
     */
    public function getJWTCustomClaims(): array
    {
        return [
            'role' => $this->role,
        ];
    }

    /**
     * Get the user's addresses.
     */
    public function addresses()
    {
        return $this->hasMany(Address::class);
    }

    /**
     * Get the user's orders.
     */
    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    /**
     * Get the user's cart.
     */
    public function cart()
    {
        return $this->hasOne(Cart::class);
    }

    /**
     * Get the user's wishlist items.
     */
    public function wishlist()
    {
        return $this->belongsToMany(\Core\Product\Models\Product::class, 'wishlists')
                    ->withTimestamps();
    }

    /**
     * Get the user's reviews.
     */
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Check if user is an admin of any kind.
     */
    public function isAdmin(): bool
    {
        return in_array($this->role, ['admin', 'super_admin', 'store_manager']);
    }

    /**
     * Check if user is specifically a super admin.
     */
    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    /**
     * Check if user is specifically a store manager.
     */
    public function isStoreManager(): bool
    {
        return $this->role === 'store_manager';
    }

    /**
     * Check if user is customer.
     */
    public function isCustomer(): bool
    {
        return $this->role === 'customer';
    }

    /**
     * Get default shipping address.
     */
    public function defaultShippingAddress()
    {
        return $this->addresses()
                    ->where('type', 'shipping')
                    ->where('is_default', true)
                    ->first();
    }

    /**
     * Get default billing address.
     */
    public function defaultBillingAddress()
    {
        return $this->addresses()
                    ->where('type', 'billing')
                    ->where('is_default', true)
                    ->first();
    }

    /**
     * Get the user's activity logs.
     */
    public function activityLogs()
    {
        return $this->hasMany(UserActivityLog::class);
    }

    /**
     * Get the user's first name, fallback to splitting full name.
     */
    public function getFirstNameAttribute($value)
    {
        if ($value) return $value;
        $parts = explode(' ', $this->name);
        return $parts[0] ?? '';
    }

    /**
     * Get the user's last name, fallback to splitting full name.
     */
    public function getLastNameAttribute($value)
    {
        if ($value) return $value;
        $parts = explode(' ', $this->name);
        if (count($parts) > 1) {
            unset($parts[0]);
            return implode(' ', $parts);
        }
        return '';
    }
}
