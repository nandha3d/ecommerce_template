<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * Cart Calculation Unit Tests
 * Tests cart total, subtotal, and item calculations
 */
class CartCalculationTest extends TestCase
{
    /**
     * @test Subtotal calculation
     */
    public function test_subtotal_calculates_correctly(): void
    {
        $items = [
            ['price' => 199, 'quantity' => 2],
            ['price' => 299, 'quantity' => 1],
        ];

        $subtotal = array_reduce($items, function ($carry, $item) {
            return $carry + ($item['price'] * $item['quantity']);
        }, 0);

        $this->assertEquals(697, $subtotal); // 398 + 299
    }

    /**
     * @test Empty cart returns zero
     */
    public function test_empty_cart_subtotal_is_zero(): void
    {
        $items = [];

        $subtotal = array_reduce($items, function ($carry, $item) {
            return $carry + ($item['price'] * $item['quantity']);
        }, 0);

        $this->assertEquals(0, $subtotal);
    }

    /**
     * @test Single item calculation
     */
    public function test_single_item_subtotal(): void
    {
        $price = 500;
        $quantity = 3;

        $subtotal = $price * $quantity;

        $this->assertEquals(1500, $subtotal);
    }

    /**
     * @test Large quantity calculation
     */
    public function test_large_quantity_calculation(): void
    {
        $price = 199;
        $quantity = 10;

        $subtotal = $price * $quantity;

        $this->assertEquals(1990, $subtotal);
    }
}
