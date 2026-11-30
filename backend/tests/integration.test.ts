import request from 'supertest';
import { createApp } from '../src/app';
import { connectDB, disconnectDB } from '../src/config/database';

describe('End-to-End System Integration', () => {
  let app: any;
  let token: string;
  let customerId: string;
  let loanId: string;

  beforeAll(async () => {
    // connectDB if not already connected
    await connectDB();
    app = createApp();

    // Authenticate admin
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin@123' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    token = loginRes.body.token;
  });

  test('1. Admin auth works and rejects unauthorized access', async () => {
    const unauth = await request(app).get('/api/dashboard/summary');
    expect(unauth.status).toBe(401);

    const auth = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${token}`);
    expect(auth.status).toBe(200);
    expect(auth.body.data.totalCapitalInvested).toBeGreaterThan(0);
  });

  test('2. Customer registration and KYC masked view works', async () => {
    const custRes = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${token}`)
      .send({
        fullName: 'Test Borrower Integration',
        mobile: '9123456789',
        address: '100 Mount Road, Guindy',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600032',
        aadhaarNumber: '123456789012',
        panNumber: 'TESTP1234X',
      });

    expect(custRes.status).toBe(201);
    expect(custRes.body.success).toBe(true);
    customerId = custRes.body.data._id;

    // Verify list returns masked Aadhaar
    const listRes = await request(app)
      .get('/api/customers?search=Test Borrower')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data[0].aadhaarMasked).toBe('XXXX-XXXX-9012');
  });

  test('3. Loan calculation preview, creation and auto-disbursement works', async () => {
    // Preview calculation
    const prevRes = await request(app)
      .post('/api/loans/preview')
      .set('Authorization', `Bearer ${token}`)
      .send({
        principalAmount: 50000,
        interestType: 'SIMPLE',
        interestRate: 10,
        durationMonths: 6,
        repaymentFrequency: 'MONTHLY',
        firstDueDate: new Date().toISOString(),
      });
    expect(prevRes.status).toBe(200);
    expect(prevRes.body.data.totalInterest).toBe(2500);

    // Create loan
    const loanRes = await request(app)
      .post('/api/loans')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customerId,
        principalAmount: 50000,
        interestType: 'SIMPLE',
        interestRate: 10,
        durationMonths: 6,
        repaymentFrequency: 'MONTHLY',
        firstDueDate: new Date().toISOString(),
        purpose: 'Integration Test Loan',
        autoApprove: true,
      });

    expect(loanRes.status).toBe(201);
    expect(loanRes.body.success).toBe(true);
    loanId = loanRes.body.data._id;
  });

  test('4. Payment collection updates loan balances and capital collections', async () => {
    const payRes = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        loanId,
        amountReceived: 8750,
        paymentMethod: 'UPI',
        transactionReference: 'TEST-UPI-1001',
      });

    expect(payRes.status).toBe(201);
    expect(payRes.body.success).toBe(true);
    expect(payRes.body.data.loan.status).toBe('PARTIALLY_PAID');
    expect(payRes.body.data.loan.outstandingTotal).toBeLessThan(52500);
  });

  test('5. Reports generation returns data', async () => {
    const repRes = await request(app)
      .get('/api/reports/loan')
      .set('Authorization', `Bearer ${token}`);

    expect(repRes.status).toBe(200);
    expect(repRes.body.data.length).toBeGreaterThan(0);
  });
});
