package com.fleetflow.repository;

import com.fleetflow.entity.Expense;
import com.fleetflow.entity.ExpenseCategory;
import com.fleetflow.entity.ExpenseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long>, JpaSpecificationExecutor<Expense> {

    List<Expense> findByVehicleIdOrderByExpenseDateDesc(Long vehicleId);

    List<Expense> findByDriverIdOrderByExpenseDateDesc(Long driverId);

    long countByStatus(ExpenseStatus status);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.status = 'APPROVED'")
    BigDecimal calculateTotalApprovedExpenses();

    @Query("SELECT e.category, COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.status = 'APPROVED' GROUP BY e.category")
    List<Object[]> calculateExpensesByCategory();
}
