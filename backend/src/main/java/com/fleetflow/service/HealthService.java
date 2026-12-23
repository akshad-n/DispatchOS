package com.fleetflow.service;

import com.fleetflow.dto.HealthResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;

/**
 * Service responsible for reporting backend runtime and database connectivity status.
 */
@Service
public class HealthService {

    private static final Logger log = LoggerFactory.getLogger(HealthService.class);

    private final DataSource dataSource;
    private final String applicationName;
    private final String applicationVersion;

    public HealthService(
            DataSource dataSource,
            @Value("${spring.application.name:fleetflow-backend}") String applicationName,
            @Value("${app.version:0.1.0}") String applicationVersion) {
        this.dataSource = dataSource;
        this.applicationName = applicationName;
        this.applicationVersion = applicationVersion;
    }

    public HealthResponse checkHealth() {
        String dbStatus = "DISCONNECTED";
        String dbProduct = "Unknown";

        try (Connection connection = dataSource.getConnection();
             PreparedStatement statement = connection.prepareStatement("SELECT 1");
             ResultSet resultSet = statement.executeQuery()) {
            if (resultSet.next() && resultSet.getInt(1) == 1) {
                dbStatus = "CONNECTED";
                dbProduct = connection.getMetaData().getDatabaseProductName();
            }
        } catch (SQLException ex) {
            log.warn("Database health check failed: {}", ex.getMessage());
        }

        return new HealthResponse(
                "UP",
                applicationName,
                applicationVersion,
                dbStatus,
                dbProduct,
                Instant.now()
        );
    }
}
