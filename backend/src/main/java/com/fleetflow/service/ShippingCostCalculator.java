package com.fleetflow.service;

import com.fleetflow.entity.ShipmentType;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class ShippingCostCalculator {

    public BigDecimal calculateCost(ShipmentType type, Double weight) {
        if (type == null || weight == null || weight <= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        double baseRate;
        double ratePerKg;

        switch (type) {
            case EXPRESS -> {
                baseRate = 50.00;
                ratePerKg = 3.00;
            }
            case HEAVY_FREIGHT -> {
                baseRate = 120.00;
                ratePerKg = 1.20;
            }
            case FRAGILE -> {
                baseRate = 45.00;
                ratePerKg = 2.20;
            }
            case COLD_CHAIN -> {
                baseRate = 80.00;
                ratePerKg = 2.80;
            }
            case STANDARD -> {
                baseRate = 25.00;
                ratePerKg = 1.50;
            }
            default -> {
                baseRate = 25.00;
                ratePerKg = 1.50;
            }
        }

        double total = baseRate + (ratePerKg * weight);
        return BigDecimal.valueOf(total).setScale(2, RoundingMode.HALF_UP);
    }
}
