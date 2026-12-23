package com.fleetflow.service;

import com.fleetflow.dto.CustomerRequest;
import com.fleetflow.dto.CustomerResponse;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.Customer;
import com.fleetflow.entity.User;
import com.fleetflow.exception.DuplicateResourceException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public CustomerService(CustomerRepository customerRepository, UserRepository userRepository) {
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CustomerResponse createCustomer(CustomerRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("A customer with email " + email + " already exists");
        }

        User user = null;
        if (request.userId() != null) {
            user = userRepository.findById(request.userId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.userId()));
        }

        Customer customer = new Customer(
                user,
                request.customerName().trim(),
                email,
                StringUtils.hasText(request.phone()) ? request.phone().trim() : null,
                StringUtils.hasText(request.address()) ? request.address().trim() : null
        );

        Customer saved = customerRepository.save(customer);
        return CustomerResponse.from(saved);
    }

    @Transactional
    public CustomerResponse updateCustomer(Long id, CustomerRequest request) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (customerRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateResourceException("Another customer already has email: " + email);
        }

        customer.setCustomerName(request.customerName().trim());
        customer.setEmail(email);
        if (request.phone() != null) {
            customer.setPhone(request.phone().trim());
        }
        if (request.address() != null) {
            customer.setAddress(request.address().trim());
        }

        Customer updated = customerRepository.save(customer);
        return CustomerResponse.from(updated);
    }

    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
        return CustomerResponse.from(customer);
    }

    @Transactional(readOnly = true)
    public CustomerResponse getCustomerByUserId(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer record not found for user ID: " + userId));
        return CustomerResponse.from(customer);
    }

    @Transactional(readOnly = true)
    public PageResponse<CustomerResponse> getCustomers(String search, Pageable pageable) {
        Specification<Customer> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("customerName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern),
                        cb.like(cb.lower(root.get("phone")), pattern)
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<CustomerResponse> page = customerRepository.findAll(spec, pageable).map(CustomerResponse::from);
        return PageResponse.from(page);
    }
}
