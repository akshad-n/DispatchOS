# FleetFlow Comprehensive User Manual

Welcome to **FleetFlow**. This manual guides users through role-specific capabilities and operational workflows.

---

## 1. System Roles & Access Matrix

FleetFlow enforces role-based separation:
- **`ADMIN`**: Full administrative authority over users, commercial fleet, drivers, finances, and system configuration.
- **`MANAGER`**: Approves shipment bookings, assigns commercial vehicles and certified drivers, oversees delivery progress, and reviews operational reports.
- **`DRIVER`**: Views assigned routes, submits live location & delivery remarks, confirms drop-offs, and logs on-road operating expenses (fuel, tolls).
- **`CUSTOMER`**: Books freight shipments, tracks parcels in real time, reviews invoices, and downloads official PDF receipts.

---

## 2. Administrator Guide

### User Management (`/admin/users`)
1. Navigate to **Administration** &rarr; **Users** in the sidebar.
2. View existing user accounts, current role, phone, and enabled status.
3. Click **Add User** to register staff members (`MANAGER`, `DRIVER`, or `ADMIN`).
4. Toggle account status (Active/Disabled) or modify system roles as needed.

### Fleet Management (`/vehicles`)
1. Click **Vehicles** to access the commercial fleet catalog.
2. Search by registration number or filter by status (`AVAILABLE`, `ON_TRIP`, `MAINTENANCE`) and type (`TRUCK`, `VAN`, `TRAILER`).
3. Click **Add Vehicle** to enter registration number, cargo capacity in kg, fuel type, and insurance expiry.

### Maintenance & Expenses (`/maintenance`, `/expenses`)
1. Review proactive **Upcoming Maintenance Alerts** for vehicles due for inspection within 30 days.
2. Log servicing tasks, technician notes, and actual repair costs.
3. Review and approve or reject driver expense submissions (fuel receipts, tolls).

---

## 3. Manager Guide

### Shipment Approvals (`/shipments`)
1. In **Shipments**, filter bookings by status `BOOKED`.
2. Inspect cargo description, weight, and delivery deadlines.
3. Click **Review Booking** to Approve or Reject the booking.

### Resource Assignment (`/shipments/:id`)
1. On an approved shipment, click **Assign Resources**.
2. Select an **Available Driver** whose licence has not expired.
3. Select an **Available Vehicle** with cargo capacity exceeding the shipment weight.
4. Click **Confirm Assignment**. The shipment status transitions to `ASSIGNED`, and the vehicle/driver are locked to `ON_DUTY` / `ON_TRIP`.

---

## 4. Driver Portal Guide

### Assigned Deliveries (`/driver/deliveries`)
1. Log in with your driver account.
2. View your active assigned trips, origin pickup address, destination address, and cargo weight.
3. Update shipment milestones as you proceed:
   - Click **Mark Picked Up** upon loading cargo at origin.
   - Click **Mark In Transit** while en route.
   - Click **Mark Out for Delivery** upon arriving at the destination area.
   - Click **Confirm Delivery** upon drop-off and recipient signature.
4. When delivery is confirmed, your status automatically resets to `AVAILABLE`.

### Submitting Road Expenses (`/expenses`)
1. Click **Expenses** &rarr; **Log Expense**.
2. Select category (`FUEL`, `TOLL`, `PARKING`, `DRIVER_EXPENSES`).
3. Enter amount, expense date, payment method, and receipt number.

---

## 5. Customer Guide

### Booking a Shipment (`/shipments/book`)
1. Log in to the Customer Portal.
2. Click **Book Shipment** in the top navigation or sidebar.
3. Fill in:
   - **Pickup Address**: Full origin street address, city, state.
   - **Destination Address**: Full destination delivery address.
   - **Freight Category**: Standard, Express, Fragile, or Heavy Freight.
   - **Package Description & Weight (kg)**.
4. Click **Calculate Estimate** to review freight charges.
5. Click **Submit Booking**. Your unique tracking number (e.g. `FF-20261127-941824`) is generated immediately.

### Public & Private Tracking (`/track`)
1. Any user (or public recipient) can visit `/track` without logging in.
2. Enter the tracking ID into the search box.
3. View the 7-stage visual timeline, current shipment status, origin/destination cities, and status history timestamps without exposing personal customer details.

### Reviewing & Paying Invoices (`/invoices`)
1. Navigate to **Invoices & Billing**.
2. Review invoice list, issued date, due date, subtotal, and tax.
3. Click **Download PDF** to save an enterprise branded invoice.
4. Click **Pay Now** to settle the balance via Credit Card, Bank Wire, or UPI.
