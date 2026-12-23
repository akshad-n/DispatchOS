package com.fleetflow.service;

import com.fleetflow.dto.ExpenseRequest;
import com.fleetflow.dto.ExpenseResponse;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.Driver;
import com.fleetflow.entity.Expense;
import com.fleetflow.entity.ExpenseCategory;
import com.fleetflow.entity.ExpenseStatus;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.ExpenseRepository;
import com.fleetflow.repository.VehicleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            VehicleRepository vehicleRepository,
            DriverRepository driverRepository) {
        this.expenseRepository = expenseRepository;
        this.vehicleRepository = vehicleRepository;
        this.driverRepository = driverRepository;
    }

    @Transactional
    public ExpenseResponse logExpense(ExpenseRequest request) {
        Vehicle vehicle = null;
        if (request.vehicleId() != null) {
            vehicle = vehicleRepository.findById(request.vehicleId()).orElse(null);
        }

        Driver driver = null;
        if (request.driverId() != null) {
            driver = driverRepository.findById(request.driverId()).orElse(null);
        }

        Expense expense = new Expense(
                vehicle,
                driver,
                request.category(),
                request.amount(),
                request.expenseDate(),
                request.paymentMethod(),
                request.receiptNumber(),
                request.status() != null ? request.status() : ExpenseStatus.PENDING,
                request.notes()
        );

        if (request.description() != null && !request.description().isBlank()) {
            expense.setDescription(request.description().trim());
        } else {
            expense.setDescription(request.category().name());
        }

        if (request.expenseType() != null && !request.expenseType().isBlank()) {
            expense.setExpenseType(request.expenseType().trim());
        } else {
            expense.setExpenseType(request.category().name());
        }

        Expense saved = expenseRepository.save(expense);
        return ExpenseResponse.from(saved);
    }

    @Transactional
    public ExpenseResponse updateExpense(Long id, ExpenseRequest request) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));

        if (request.vehicleId() != null) {
            Vehicle vehicle = vehicleRepository.findById(request.vehicleId()).orElse(null);
            expense.setVehicle(vehicle);
        }

        if (request.driverId() != null) {
            Driver driver = driverRepository.findById(request.driverId()).orElse(null);
            expense.setDriver(driver);
        }

        if (request.category() != null) expense.setCategory(request.category());
        if (request.amount() != null) expense.setAmount(request.amount());
        if (request.expenseDate() != null) expense.setExpenseDate(request.expenseDate());
        if (request.paymentMethod() != null) expense.setPaymentMethod(request.paymentMethod());
        if (request.receiptNumber() != null) expense.setReceiptNumber(request.receiptNumber());
        if (request.status() != null) expense.setStatus(request.status());
        if (request.description() != null) expense.setDescription(request.description());
        if (request.expenseType() != null) expense.setExpenseType(request.expenseType());
        if (request.notes() != null) expense.setNotes(request.notes());

        Expense updated = expenseRepository.save(expense);
        return ExpenseResponse.from(updated);
    }

    @Transactional
    public ExpenseResponse updateExpenseStatus(Long id, ExpenseStatus status) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));

        expense.setStatus(status);
        Expense updated = expenseRepository.save(expense);
        return ExpenseResponse.from(updated);
    }

    @Transactional(readOnly = true)
    public ExpenseResponse getExpenseById(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));
        return ExpenseResponse.from(expense);
    }

    @Transactional(readOnly = true)
    public PageResponse<ExpenseResponse> getExpenses(Long vehicleId, ExpenseCategory category, ExpenseStatus status, Pageable pageable) {
        Specification<Expense> spec = (root, query, cb) -> {
            var predicate = cb.conjunction();
            if (vehicleId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("vehicle").get("id"), vehicleId));
            }
            if (category != null) {
                predicate = cb.and(predicate, cb.equal(root.get("category"), category));
            }
            if (status != null) {
                predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            }
            return predicate;
        };

        Page<ExpenseResponse> page = expenseRepository.findAll(spec, pageable).map(ExpenseResponse::from);
        return PageResponse.from(page);
    }

    @Transactional(readOnly = true)
    public Map<String, BigDecimal> getExpensesByCategory(LocalDate startDate, LocalDate endDate) {
        List<Expense> expenses = expenseRepository.findAll();
        Map<String, BigDecimal> map = new HashMap<>();

        for (ExpenseCategory cat : ExpenseCategory.values()) {
            map.put(cat.name(), BigDecimal.ZERO);
        }

        for (Expense e : expenses) {
            if (e.getStatus() == ExpenseStatus.APPROVED || e.getStatus() == ExpenseStatus.PENDING) {
                boolean inRange = (startDate == null || !e.getExpenseDate().isBefore(startDate)) &&
                                  (endDate == null || !e.getExpenseDate().isAfter(endDate));
                if (inRange && e.getCategory() != null) {
                    map.merge(e.getCategory().name(), e.getAmount(), BigDecimal::add);
                }
            }
        }

        return map;
    }

    @Transactional
    public void deleteExpense(Long id) {
        if (!expenseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Expense not found with ID: " + id);
        }
        expenseRepository.deleteById(id);
    }
}
