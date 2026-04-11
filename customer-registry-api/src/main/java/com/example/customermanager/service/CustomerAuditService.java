package com.example.customermanager.service;

import com.example.customermanager.audit.CustomRevisionEntity;
import com.example.customermanager.dto.CustomerRevisionResponse;
import com.example.customermanager.exception.CustomerNotFoundException;
import com.example.customermanager.model.Customer;
import com.example.customermanager.repository.CustomerRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.envers.AuditReader;
import org.hibernate.envers.AuditReaderFactory;
import org.hibernate.envers.RevisionType;
import org.hibernate.envers.query.AuditEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerAuditService {

    private static final Logger log = LoggerFactory.getLogger(CustomerAuditService.class);

    @PersistenceContext
    private EntityManager entityManager;

    private final CustomerRepository customerRepository;

    public CustomerAuditService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    /**
     * Returns the full audit history for a customer, ordered oldest-first.
     *
     * @throws CustomerNotFoundException if no customer exists with the given id
     */
    @Transactional(readOnly = true)
    public List<CustomerRevisionResponse> getHistory(String customerId) {
        log.debug("Fetching audit history for customer id={}", customerId);
        if (!customerRepository.existsById(customerId)) {
            log.warn("Audit history requested for non-existent customer id={}", customerId);
            throw new CustomerNotFoundException(customerId);
        }

        AuditReader reader = AuditReaderFactory.get(entityManager);

        @SuppressWarnings("unchecked")
        List<Object[]> rows = reader.createQuery()
                .forRevisionsOfEntity(Customer.class, false, true)
                .add(AuditEntity.id().eq(customerId))
                .addOrder(AuditEntity.revisionNumber().asc())
                .getResultList();

        List<CustomerRevisionResponse> result = rows.stream()
                .map(row -> {
                    Customer entity              = (Customer) row[0];
                    CustomRevisionEntity revInfo = (CustomRevisionEntity) row[1];
                    RevisionType revType         = (RevisionType) row[2];
                    return new CustomerRevisionResponse(
                            revInfo.getRev(),
                            revInfo.getRevtstmp(),
                            revType,
                            entity
                    );
                })
                .toList();
        log.debug("Found {} revision(s) for customer id={}", result.size(), customerId);
        return result;
    }
}
