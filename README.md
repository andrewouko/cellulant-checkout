# Cellulant checkout sample

A small, working example of taking a payment through Cellulant's hosted checkout (Tingg Express, v2). I worked on checkout at Cellulant, and this covers the path from having merchant keys to a customer paying.

It matches the gateway as of September 2023. Check Cellulant's current documentation before building on it.

## How a payment flows

```text
Browser: order form
   |  1. sends the order
Your server: encrypts it with your keys
   |  2. returns the encrypted order and your access key
Browser: opens Cellulant's checkout, as a full page or a pop-up
   |  3. the customer pays
Cellulant: sends the customer back to your success, failed or pending page
           and tells your server the result on your webhook
```

## Run it

You need Node and test keys from a Cellulant merchant account.

```bash
cd server
npm install
cp .env.example .env      # add ACCESS_KEY, IV_KEY and SECRET_KEY
npm start                 # http://localhost:4000
```

Put your service code in `form/order.js`, then open `form/index.html` in a browser. Tick **modal** for the pop-up, or leave it off for the full page.

Cellulant can't reach `localhost`. To receive the webhook while testing, use a tunnel such as ngrok and change `paymentWebhookUrl` in the form.

## The parts to get right

- **The keys stay on the server.** Encrypting in the browser would give them to every visitor.
- **The encryption has to match exactly:** AES-256-CBC, with the key and IV taken from SHA-256 hashes, then Base64 twice. It's all in [`server/Encryption.js`](server/Encryption.js).
- **The redirect isn't proof of payment.** A customer can close the tab or edit the address. Confirm the order from the webhook or a status check.
- **The due date must be in the future,** and the phone number needs its country code.

## What this leaves out

It's a sample, so it logs the webhook and stops. A real integration also checks the amount, ignores repeated webhooks and records each order.

An earlier experiment with version 3 of the checkout is on the `express-3.0` branch.
