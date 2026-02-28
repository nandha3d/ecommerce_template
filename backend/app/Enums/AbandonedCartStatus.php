<?php
declare(strict_types=1);

namespace App\Enums;

enum AbandonedCartStatus: string
{
    case PENDING = 'pending';
    case EMAIL_SENT = 'email_sent';
    case RECOVERED = 'recovered';
    case EXPIRED = 'expired';
}
