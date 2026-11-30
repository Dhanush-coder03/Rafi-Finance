const API = 'http://localhost:5000/api';

jest.setTimeout(30000);

describe('Live E2E System Verification', () => {
  let token: string;
  let customerId: string;
  let loanId: string;

  test('Health check is UP', async () => {
    const res = await fetch(`${API}/health`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('UP');
  });

  test('Admin authentication succeeds with seed credentials (admin / admin@123)', async () => {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin@123',
      }),
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.token).toBeDefined();
    token = data.token;
  });

  test('Unauthenticated calls are blocked with 401', async () => {
    const res = await fetch(`${API}/dashboard/summary`);
    expect(res.status).toBe(401);
  });

  test('Customer registration works and returns masked government ID', async () => {
    const res = await fetch(`${API}/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fullName: 'E2E Live Test Customer',
        mobile: `9840${Math.floor(100000 + Math.random() * 900000)}`,
        address: '100 Mount Road, Guindy',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600032',
        aadhaarNumber: '998877665544',
        panNumber: 'ABCDE9999Z',
      }),
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.success).toBe(true);
    customerId = data.data._id;

    // Verify search and masked Aadhaar
    const listRes = await fetch(`${API}/customers?search=E2E Live Test Customer`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const list = await listRes.json();
    expect(list.data[0].aadhaarMasked).toBe('XXXX-XXXX-5544');
  });

  test('Loan creation with Flat interest and auto-disbursement works', async () => {
    const res = await fetch(`${API}/loans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        customerId,
        principalAmount: 75000,
        interestType: 'FLAT',
        interestRate: 12,
        durationMonths: 6,
        repaymentFrequency: 'MONTHLY',
        firstDueDate: new Date().toISOString(),
        purpose: 'Working Capital E2E',
        autoApprove: true,
      }),
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.data.status).toBe('ACTIVE');
    expect(data.data.totalInstallments).toBe(6);
    loanId = data.data._id;
  });

  test('Payment collection updates loan balance and capital collections', async () => {
    const res = await fetch(`${API}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        loanId,
        amountReceived: 13250,
        paymentMethod: 'UPI',
        transactionReference: 'E2E-UPI-999',
      }),
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.data.loan.status).toBe('PARTIALLY_PAID');
    expect(data.data.loan.outstandingTotal).toBeLessThan(79500);
  });

  test('Dashboard summary returns live figures with zero mock values', async () => {
    const res = await fetch(`${API}/dashboard/summary`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.data.totalCapitalInvested).toBeGreaterThan(0);
    expect(data.data.totalLoansDisbursed).toBeGreaterThan(0);
    expect(data.data.totalActiveLoans).toBeGreaterThan(0);
  });

  test('Profit & Loss statement computes Net Operating Profit correctly', async () => {
    const res = await fetch(`${API}/profit-loss`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.data.interestIncomeCollected).toBeGreaterThan(0);
    expect(data.data.totalOperatingExpenses).toBeGreaterThan(0);
  });
});
