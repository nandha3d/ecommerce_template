<?php

namespace App\Mail;

use App\Models\ReturnRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ReturnStatusMail extends Mailable
{
    use Queueable, SerializesModels;

    public $returnRequest;

    public function __construct(ReturnRequest $returnRequest)
    {
        $this->returnRequest = $returnRequest;
    }

    public function build()
    {
        return $this->subject("Update on your Return Request #" . $this->returnRequest->return_number)
                    ->view('emails.returns.status')
                    ->with([
                        'returnRequest' => $this->returnRequest,
                        'status' => ucfirst(str_replace('_', ' ', $this->returnRequest->status)),
                    ]);
    }
}
