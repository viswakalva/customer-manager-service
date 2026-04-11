/**
 * Customer Manager – frontend logic
 * Plain ES2021, no framework dependencies.
 */

const API_BASE = '/api/v1/customers';

// ── DOM refs ──────────────────────────────────────────────────────────────────
const form        = document.getElementById('customer-form');
const submitBtn   = document.getElementById('submit-btn');
const refreshBtn  = document.getElementById('refresh-btn');
const customerList = document.getElementById('customer-list');
const countBadge  = document.getElementById('customer-count');
const formFeedback = document.getElementById('form-feedback');
const listFeedback = document.getElementById('list-feedback');

// ── Utility helpers ───────────────────────────────────────────────────────────

function showFeedback(el, message, type) {
    el.textContent = message;
    el.className = `feedback ${type}`;
    el.classList.remove('hidden');
    if (type === 'success') {
        setTimeout(() => el.classList.add('hidden'), 4000);
    }
}

function clearFeedback(el) {
    el.textContent = '';
    el.className = 'feedback hidden';
}

function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);
    if (input) input.classList.toggle('input-error', !!message);
    if (errorEl) errorEl.textContent = message || '';
}

function clearAllFieldErrors() {
    ['firstName', 'lastName', 'dateOfBirth'].forEach(f => setFieldError(f, ''));
}

function formatDate(isoDate) {
    if (!isoDate) return '—';
    const [y, m, d] = isoDate.split('-');
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric'
    });
}

// ── Client-side validation ────────────────────────────────────────────────────

function validateForm(data) {
    let valid = true;

    if (!data.firstName.trim()) {
        setFieldError('firstName', 'First name is required.');
        valid = false;
    } else if (data.firstName.trim().length > 100) {
        setFieldError('firstName', 'Must be 100 characters or fewer.');
        valid = false;
    } else {
        setFieldError('firstName', '');
    }

    if (!data.lastName.trim()) {
        setFieldError('lastName', 'Last name is required.');
        valid = false;
    } else if (data.lastName.trim().length > 100) {
        setFieldError('lastName', 'Must be 100 characters or fewer.');
        valid = false;
    } else {
        setFieldError('lastName', '');
    }

    if (!data.dateOfBirth) {
        setFieldError('dateOfBirth', 'Date of birth is required.');
        valid = false;
    } else if (data.dateOfBirth >= new Date().toISOString().split('T')[0]) {
        setFieldError('dateOfBirth', 'Date of birth must be in the past.');
        valid = false;
    } else {
        setFieldError('dateOfBirth', '');
    }

    return valid;
}

// ── Render ────────────────────────────────────────────────────────────────────

function renderCustomers(customers) {
    countBadge.textContent = customers.length;

    if (customers.length === 0) {
        customerList.innerHTML = '<p class="empty-state">No customers yet. Add one above.</p>';
        return;
    }

    customerList.innerHTML = customers.map(c => `
        <div class="customer-card" data-id="${c.id}">
            <div class="customer-info">
                <strong>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</strong>
                <small>DOB: ${formatDate(c.dateOfBirth)} &nbsp;|&nbsp; Age: ${c.age}</small>
            </div>
            <div class="customer-meta">
                <span>ID #${c.id}</span>
            </div>
        </div>
    `).join('');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

// ── API calls ─────────────────────────────────────────────────────────────────

async function fetchCustomers() {
    refreshBtn.disabled = true;
    clearFeedback(listFeedback);
    try {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data = await res.json();
        renderCustomers(data);
    } catch (err) {
        showFeedback(listFeedback, 'Failed to load customers. Please refresh.', 'error');
        console.error('Fetch customers error:', err);
    } finally {
        refreshBtn.disabled = false;
    }
}

async function createCustomer(payload) {
    const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.status === 201) {
        return { ok: true, data: await res.json() };
    }

    const body = await res.json().catch(() => ({}));
    return { ok: false, status: res.status, body };
}

// ── Form submit ───────────────────────────────────────────────────────────────

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFeedback(formFeedback);
    clearAllFieldErrors();

    const payload = {
        firstName:   form.firstName.value,
        lastName:    form.lastName.value,
        dateOfBirth: form.dateOfBirth.value
    };

    if (!validateForm(payload)) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving…';

    const result = await createCustomer(payload);

    submitBtn.disabled = false;
    submitBtn.textContent = 'Add Customer';

    if (result.ok) {
        showFeedback(formFeedback,
            `Customer "${result.data.firstName} ${result.data.lastName}" added successfully.`,
            'success');
        form.reset();
        clearAllFieldErrors();
        await fetchCustomers();
    } else {
        const fieldErrors = result.body?.fieldErrors;
        if (fieldErrors) {
            Object.entries(fieldErrors).forEach(([field, msg]) => setFieldError(field, msg));
            showFeedback(formFeedback, 'Please fix the errors below.', 'error');
        } else {
            showFeedback(formFeedback,
                result.body?.detail || 'Failed to create customer. Please try again.',
                'error');
        }
    }
});

// ── Refresh button ────────────────────────────────────────────────────────────

refreshBtn.addEventListener('click', fetchCustomers);

// ── Init ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', fetchCustomers);
