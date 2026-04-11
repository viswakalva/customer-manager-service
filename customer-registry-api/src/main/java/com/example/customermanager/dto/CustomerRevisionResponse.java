package com.example.customermanager.dto;

import com.example.customermanager.model.Customer;
import org.hibernate.envers.RevisionType;

import java.time.Instant;

/**
 * Represents a single point in a customer's audit history.
 *
 * <p>{@code snapshot} is {@code null} for {@code DEL} revisions because Envers only
 * stores the primary key on deletion — all other fields are {@code null} in the audit
 * row and would cause NPE if passed to {@link CustomerResponse}.
 */
public class CustomerRevisionResponse {

    private final int revisionNumber;
    private final Instant revisionTimestamp;
    private final String changeType;      // ADD | MOD | DEL
    private final CustomerResponse snapshot; // null for DEL

    public CustomerRevisionResponse(int revisionNumber, long revtstmp,
                                    RevisionType revType, Customer entity) {
        this.revisionNumber    = revisionNumber;
        this.revisionTimestamp = Instant.ofEpochMilli(revtstmp);
        this.changeType        = revType.name();
        this.snapshot          = (revType != RevisionType.DEL && entity != null)
                                 ? new CustomerResponse(entity)
                                 : null;
    }

    public int getRevisionNumber()        { return revisionNumber; }
    public Instant getRevisionTimestamp() { return revisionTimestamp; }
    public String getChangeType()         { return changeType; }
    public CustomerResponse getSnapshot() { return snapshot; }
}
