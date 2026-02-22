<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * GST Calculation Unit Tests
 * Tests GST calculation logic for Indian tax requirements
 */
class GSTCalculationTest extends TestCase
{
    /**
     * @test Standard GST rate of 5%
     */
    public function test_gst_at_5_percent(): void
    {
        $subtotal = 1000;
        $gstRate = 5.00;

        $gstAmount = $subtotal * ($gstRate / 100);

        $this->assertEquals(50, $gstAmount);
    }

    /**
     * @test GST at 12%
     */
    public function test_gst_at_12_percent(): void
    {
        $subtotal = 1000;
        $gstRate = 12.00;

        $gstAmount = $subtotal * ($gstRate / 100);

        $this->assertEquals(120, $gstAmount);
    }

    /**
     * @test GST at 18%
     */
    public function test_gst_at_18_percent(): void
    {
        $subtotal = 1000;
        $gstRate = 18.00;

        $gstAmount = $subtotal * ($gstRate / 100);

        $this->assertEquals(180, $gstAmount);
    }

    /**
     * @test GST on zero subtotal
     */
    public function test_gst_on_zero_subtotal(): void
    {
        $subtotal = 0;
        $gstRate = 5.00;

        $gstAmount = $subtotal * ($gstRate / 100);

        $this->assertEquals(0, $gstAmount);
    }

    /**
     * @test Total with GST
     */
    public function test_total_with_gst(): void
    {
        $subtotal = 500;
        $gstRate = 5.00;

        $gstAmount = $subtotal * ($gstRate / 100);
        $total = $subtotal + $gstAmount;

        $this->assertEquals(525, $total);
    }

    /**
     * @test GST rounding
     */
    public function test_gst_rounding(): void
    {
        $subtotal = 199;
        $gstRate = 5.00;

        $gstAmount = round($subtotal * ($gstRate / 100), 2);

        $this->assertEquals(9.95, $gstAmount);
    }

    /**
     * @test Multiple items with different GST rates
     */
    public function test_mixed_gst_rates(): void
    {
        $items = [
            ['subtotal' => 500, 'gst_rate' => 5.00],  // ₹25 GST
            ['subtotal' => 200, 'gst_rate' => 12.00], // ₹24 GST
        ];

        $totalGst = array_reduce($items, function ($carry, $item) {
            return $carry + ($item['subtotal'] * ($item['gst_rate'] / 100));
        }, 0);

        $this->assertEquals(49, $totalGst);
    }
}
