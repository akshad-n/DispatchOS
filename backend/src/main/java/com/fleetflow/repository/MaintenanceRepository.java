package com.fleetflow.repository;

import com.fleetflow.entity.Maintenance;
import com.fleetflow.entity.MaintenanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface MaintenanceRepository extends JpaRepository<Maintenance, Long>, JpaSpecificationExecutor<Maintenance> {

    List<Maintenance> findByVehicleIdOrderByScheduledDateDesc(Long vehicleId);

    long countByStatus(MaintenanceStatus status);

    @Query("SELECT COALESCE(SUM(m.cost), 0) FROM Maintenance m WHERE m.status = 'COMPLETED'")
    BigDecimal calculateTotalCompletedMaintenanceCost();
}
