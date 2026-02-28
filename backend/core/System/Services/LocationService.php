<?php
declare(strict_types=1);

namespace Core\System\Services;

class LocationService
{
    /**
     * Get list of supported countries.
     * In a real app, this would come from a DB or comprehensive JSON.
     */
    public function getCountries(): array
    {
        return [
            ['code' => 'US', 'name' => 'United States'],
            ['code' => 'IN', 'name' => 'India'],
            ['code' => 'GB', 'name' => 'United Kingdom'],
            ['code' => 'CA', 'name' => 'Canada'],
            ['code' => 'AU', 'name' => 'Australia'],
            ['code' => 'DE', 'name' => 'Germany'],
            ['code' => 'FR', 'name' => 'France'],
            ['code' => 'AE', 'name' => 'United Arab Emirates'],
        ];
    }

    /**
     * Get states for a country.
     */
    public function getStates(string $countryCode): array
    {
        $states = [
            'IN' => [
                ['code' => '01', 'name' => 'Jammu and Kashmir'],
                ['code' => '02', 'name' => 'Himachal Pradesh'],
                ['code' => '03', 'name' => 'Punjab'],
                ['code' => '04', 'name' => 'Chandigarh'],
                ['code' => '05', 'name' => 'Uttarakhand'],
                ['code' => '06', 'name' => 'Haryana'],
                ['code' => '07', 'name' => 'Delhi'],
                ['code' => '08', 'name' => 'Rajasthan'],
                ['code' => '09', 'name' => 'Uttar Pradesh'],
                ['code' => '10', 'name' => 'Bihar'],
                ['code' => '11', 'name' => 'Sikkim'],
                ['code' => '12', 'name' => 'Arunachal Pradesh'],
                ['code' => '13', 'name' => 'Nagaland'],
                ['code' => '14', 'name' => 'Manipur'],
                ['code' => '15', 'name' => 'Mizoram'],
                ['code' => '16', 'name' => 'Tripura'],
                ['code' => '17', 'name' => 'Meghalaya'],
                ['code' => '18', 'name' => 'Assam'],
                ['code' => '19', 'name' => 'West Bengal'],
                ['code' => '20', 'name' => 'Jharkhand'],
                ['code' => '21', 'name' => 'Odisha'],
                ['code' => '22', 'name' => 'Chhattisgarh'],
                ['code' => '23', 'name' => 'Madhya Pradesh'],
                ['code' => '24', 'name' => 'Gujarat'],
                ['code' => '27', 'name' => 'Maharashtra'],
                ['code' => '29', 'name' => 'Karnataka'],
                ['code' => '30', 'name' => 'Goa'],
                ['code' => '32', 'name' => 'Kerala'],
                ['code' => '33', 'name' => 'Tamil Nadu'],
                ['code' => '36', 'name' => 'Telangana'],
                ['code' => '37', 'name' => 'Andhra Pradesh'],
            ],
            'US' => [
                ['code' => 'AL', 'name' => 'Alabama'],
                ['code' => 'AK', 'name' => 'Alaska'],
                ['code' => 'AZ', 'name' => 'Arizona'],
                ['code' => 'AR', 'name' => 'Arkansas'],
                ['code' => 'CA', 'name' => 'California'],
                ['code' => 'CO', 'name' => 'Colorado'],
                ['code' => 'CT', 'name' => 'Connecticut'],
                ['code' => 'DE', 'name' => 'Delaware'],
                ['code' => 'FL', 'name' => 'Florida'],
                ['code' => 'GA', 'name' => 'Georgia'],
                ['code' => 'HI', 'name' => 'Hawaii'],
                ['code' => 'ID', 'name' => 'Idaho'],
                ['code' => 'IL', 'name' => 'Illinois'],
                ['code' => 'IN', 'name' => 'Indiana'],
                ['code' => 'IA', 'name' => 'Iowa'],
                ['code' => 'KS', 'name' => 'Kansas'],
                ['code' => 'KY', 'name' => 'Kentucky'],
                ['code' => 'LA', 'name' => 'Louisiana'],
                ['code' => 'ME', 'name' => 'Maine'],
                ['code' => 'MD', 'name' => 'Maryland'],
                ['code' => 'MA', 'name' => 'Massachusetts'],
                ['code' => 'MI', 'name' => 'Michigan'],
                ['code' => 'MN', 'name' => 'Minnesota'],
                ['code' => 'MS', 'name' => 'Mississippi'],
                ['code' => 'MO', 'name' => 'Missouri'],
                ['code' => 'MT', 'name' => 'Montana'],
                ['code' => 'NE', 'name' => 'Nebraska'],
                ['code' => 'NV', 'name' => 'Nevada'],
                ['code' => 'NH', 'name' => 'New Hampshire'],
                ['code' => 'NJ', 'name' => 'New Jersey'],
                ['code' => 'NM', 'name' => 'New Mexico'],
                ['code' => 'NY', 'name' => 'New York'],
                ['code' => 'NC', 'name' => 'North Carolina'],
                ['code' => 'ND', 'name' => 'North Dakota'],
                ['code' => 'OH', 'name' => 'Ohio'],
                ['code' => 'OK', 'name' => 'Oklahoma'],
                ['code' => 'OR', 'name' => 'Oregon'],
                ['code' => 'PA', 'name' => 'Pennsylvania'],
                ['code' => 'RI', 'name' => 'Rhode Island'],
                ['code' => 'SC', 'name' => 'South Carolina'],
                ['code' => 'SD', 'name' => 'South Dakota'],
                ['code' => 'TN', 'name' => 'Tennessee'],
                ['code' => 'TX', 'name' => 'Texas'],
                ['code' => 'UT', 'name' => 'Utah'],
                ['code' => 'VT', 'name' => 'Vermont'],
                ['code' => 'VA', 'name' => 'Virginia'],
                ['code' => 'WA', 'name' => 'Washington'],
                ['code' => 'WV', 'name' => 'West Virginia'],
                ['code' => 'WI', 'name' => 'Wisconsin'],
                ['code' => 'WY', 'name' => 'Wyoming'],
            ]
        ];

        return $states[strtoupper($countryCode)] ?? [];
    }
}
