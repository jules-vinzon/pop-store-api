# Pop Store API

Backend API for **Pop Store**, a flash-sale application designed to handle high-concurrency purchase requests using asynchronous processing and real-time status updates.

The API is built with **Node.js, Express, MongoDB, Redis, BullMQ, and MQTT**. Purchase requests are placed into a Redis-backed queue and processed asynchronously, helping prevent direct database contention during high-traffic flash-sale events.

## Features

* User registration and authentication
* JWT-based authentication
* Secure HTTP-only cookie authentication
* Product and stock management
* Flash-sale purchase flow
* Redis-backed purchase queue
* BullMQ for asynchronous purchase processing
* MQTT for real-time purchase status notifications
* MongoDB for persistent data storage
* Request validation
* CORS configuration
* Password hashing with bcrypt
* Seed scripts for initial data
* Support for load/stress testing with k6 scripts

## Architecture

The purchase flow is designed to handle a large number of concurrent users:

Client / UI -> Express API -> Purchase Queue (Redis / BullMQ) -> Purchase Worker -> MongoDB -> MQTT -> Client / UI 

This allows the API to accept purchase requests quickly while the actual purchase processing happens asynchronously.

## Tech Stack
* Node.js - Runtime
* Express.js - REST API framework
* MongoDB - Primary database   
* Mongoose - MongoDB ODM   
* Redis - Queue and temporary data storage
* BullMQ - Purchase job queue  
* MQTT - Real-time communication   
* JWT - Authentication
* bcrypt - Password hashing 
* Helmet - HTTP security headers 


## Requirements

Before running the API, make sure you have:

* Node.js
* Yarn or npm
* MongoDB
* Redis
* MQTT broker

## Installation

Clone the repository:

```bash
git clone https://github.com/jules-vinzon/pop-store-api.git
cd pop-store-api
```

Install dependencies:

```bash
yarn install
```

or:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000

MONGODB_URI=mongodb://localhost:27017/pop-store

REDIS_HOST=localhost
REDIS_PORT=6379

MQTT_BROKER_URL=mqtt://localhost:1883

JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:3000
```

> Update the values according to your local MongoDB, Redis, MQTT broker, and application configuration.


## Running the API

### Development

```bash
yarn dev
```

or:

```bash
npm run dev
```


## Flash Sale Purchase Flow

When a user attempts to purchase an item during the flash sale:

1. The UI sends a purchase request to the API.
2. The API validates the authenticated user and purchase request.
3. The purchase request is added to the Redis/BullMQ queue.
4. A queue worker processes the purchase asynchronously.
5. The product stock is updated in MongoDB when the purchase is successfully processed.
6. The backend publishes the purchase status through MQTT.
7. The UI receives the MQTT event and updates the user's purchase status and displayed stock.

This approach prevents every concurrent purchase request from directly competing for database resources.

## Load Testing

A k6 script is included in the `scripts` directory for testing the flash-sale purchase flow.

Example:

```bash
k6 run scripts/flash-sale.js
```

This can be used to simulate multiple concurrent virtual users attempting to purchase products during a flash sale.

## Security

The API implements several security mechanisms:

* JWT authentication
* HTTP-only authentication cookies
* Password hashing with bcrypt
* Helmet security middleware
* CORS configuration
* Request validation
* Protected routes
* Environment-based secrets

## Related Project

Frontend:

[Pop Store UI](https://github.com/jules-vinzon/pop-store-ui)

## Author

**Jules Vinzon**

GitHub: [@jules-vinzon](https://github.com/jules-vinzon)
