# FleetFlow Database Entity-Relationship Diagram (ERD)

## Complete Data Model

```mermaid
erDiagram
    users ||--o{ revoked_tokens : owns
    users ||--o| drivers : "user profile"
    users ||--o| customers : "account link"
    
    customers ||--o{ shipments : "books"
    customers ||--o{ invoices : "billed to"
    
    vehicles ||--o{ assignments : "assigned to"
    vehicles ||--o{ maintenance : "services"
    vehicles ||--o{ expenses : "incurs"
    
    drivers ||--o{ assignments : "operates"
    drivers ||--o{ expenses : "logs"
    
    shipments ||--o{ assignments : "dispatched via"
    shipments ||--o{ tracking_history : "tracks"
    shipments ||--o| invoices : "invoiced by"
    shipments ||--o{ payments : "paid for"
    
    invoices ||--o{ payments : "settled via"

    users {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar password
        varchar phone
        varchar role
        boolean enabled
        timestamp created_at
        timestamp updated_at
    }

    vehicles {
        bigint id PK
        varchar registration_number UK
        varchar vehicle_type
        varchar model
        double capacity
        varchar fuel_type
        date insurance_expiry
        date registration_date
        double odometer_reading
        varchar status
        timestamp created_at
        timestamp updated_at
    }

    drivers {
        bigint id PK
        bigint user_id FK
        varchar licence_number UK
        date licence_expiry
        integer experience_years
        varchar address
        varchar availability_status
        timestamp created_at
        timestamp updated_at
    }

    customers {
        bigint id PK
        bigint user_id FK
        varchar customer_name
        varchar email
        varchar phone
        varchar address
        timestamp created_at
        timestamp updated_at
    }

    shipments {
        bigint id PK
        varchar tracking_number UK
        bigint customer_id FK
        varchar pickup_address
        varchar destination_address
        text package_description
        double weight
        varchar shipment_type
        date booking_date
        date expected_delivery_date
        numeric shipping_cost
        varchar payment_status
        varchar status
        timestamp created_at
        timestamp updated_at
    }

    assignments {
        bigint id PK
        bigint shipment_id FK
        bigint driver_id FK
        bigint vehicle_id FK
        timestamp assigned_at
        varchar assignment_status
        timestamp completed_at
        varchar notes
    }

    tracking_history {
        bigint id PK
        bigint shipment_id FK
        varchar status
        varchar location
        double latitude
        double longitude
        text remarks
        varchar updated_by
        timestamp updated_at
    }

    maintenance {
        bigint id PK
        bigint vehicle_id FK
        varchar service_type
        numeric cost
        date scheduled_date
        date completed_date
        date next_service_date
        varchar description
        varchar status
        text notes
        varchar performed_by
        timestamp created_at
        timestamp updated_at
    }

    expenses {
        bigint id PK
        bigint vehicle_id FK
        bigint driver_id FK
        varchar category
        varchar expense_type
        varchar description
        numeric amount
        date expense_date
        varchar payment_method
        varchar receipt_number
        varchar status
        text notes
        timestamp created_at
        timestamp updated_at
    }

    invoices {
        bigint id PK
        varchar invoice_number UK
        bigint shipment_id FK
        bigint customer_id FK
        date issue_date
        date due_date
        numeric subtotal
        numeric tax
        numeric total_amount
        varchar payment_status
        text notes
        timestamp created_at
        timestamp updated_at
    }

    payments {
        bigint id PK
        bigint invoice_id FK
        bigint shipment_id FK
        numeric amount
        varchar payment_method
        timestamp payment_date
        varchar status
        varchar transaction_reference UK
        text notes
        timestamp created_at
    }
```
