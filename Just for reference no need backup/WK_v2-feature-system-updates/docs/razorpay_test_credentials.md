# Razorpay Test Credentials & Scenarios

This document contains the official test credentials and instructions for testing various payment modes in the Razorpay Sandbox environment.

> **Note:** Ensure your Razorpay Dashboard is in **Test Mode** and you are using **Test API Keys**.

## 1. Test Card Numbers

Use the following card numbers to test Credit/Debit Card and EMI payments.

| Card Network | Card Number | Expiry Date | CVV |
| :--- | :--- | :--- | :--- |
| **Visa** | `4100 2800 0000 1007` | Any Future Date | Any 3 Digits (e.g., 123) |
| **MasterCard** | `5500 6700 0000 1002` | Any Future Date | Any 3 Digits |
| **Amex** | `3402 560004 01007` | Any Future Date | Any 4 Digits |
| **Maestro** | `5018 7800 0000 0000` | Any Future Date | Any 3 Digits |
| **Diners Club** | `3608 280009 1007` | Any Future Date | Any 3 Digits |
| **Rupay** | `6527 6589 0000 1005` | Any Future Date | Any 3 Digits |

### Testing Scenarios (Cards)
After entering card details and clicking "Pay":
1. You will be redirected to a **Bank Simulator** page.
2. Click **Success** to simulate a successful payment.
3. Click **Failure** to simulate a failed payment.

---

## 2. UPI (Unified Payments Interface)

Use these VPA (Virtual Payment Address) handles to test UPI flows.

| Scenario | UPI ID / VPA | Description |
| :--- | :--- | :--- |
| **Success** | `success@razorpay` | Simulates a successful transaction immediately. |
| **Failure** | `failure@razorpay` | Simulates a failed transaction. |

---

## 3. Netbanking

No specific username/password is required for test banks.

1. Select **Netbanking** as the payment mode.
2. Choose any **Test Bank** (e.g., "Razorpay Bank" or specific banks visible in test mode).
3. You will be redirected to a bank simulation page.
4. Select **Success** or **Failure** to complete the flow.

---

## 4. Wallets

Razorpay Sandbox uses a generic simulation for wallets.

1. Select **Wallet** as the payment mode.
2. Choose a wallet (e.g., FreeCharge, Ola Money, PayZapp).
   - **Note:** Paytm and PhonePe might require linking a real number in some live scenarios, but in sandbox, they often redirect to a simulation.
3. If prompted for a phone number, use `9999999999`.
4. Proceed to the simulation screen and choose the payment status.

---

## 5. EMI (Equated Monthly Installment)

EMI works similarly to Card payments.

1. Select **EMI** as the payment mode.
2. Enter one of the **Test Card Numbers** (from Section 1).
3. Select an EMI tenure (e.g., 3 months, 6 months).
4. Complete the simulated 3D Secure verification by clicking **Success**.

---

## 6. Pay Later

1. Select **Pay Later** (e.g., ePayLater, Lazypay).
2. Enter a test simulated phone number (e.g., `9999999999`) if prompted.
3. Enter any OTP (e.g., `1234`) if prompted.
4. Complete the payment via the simulated success screen.

## 7. Common Test Data

| Field | Value |
| :--- | :--- |
| **Email** | `test@razorpay.com` |
| **Phone** | `9999999999` |
| **OTP** | `1234` or `123456` (if requested by simulation) |
