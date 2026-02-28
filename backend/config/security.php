<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Content Security Policy (CSP) Extras
    |--------------------------------------------------------------------------
    |
    | These values are appended to the default CSP headers in production.
    |
    */

    'csp' => [
        'extra_script_src' => env('CSP_EXTRA_SCRIPT_SRC'),
        'extra_connect_src' => env('CSP_EXTRA_CONNECT_SRC'),
        'extra_frame_src' => env('CSP_EXTRA_FRAME_SRC'),
    ],
];
