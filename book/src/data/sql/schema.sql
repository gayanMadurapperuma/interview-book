-- The SQL Practice dataset: a small online shop with product analytics,
-- an org chart, subscriptions and meeting-room bookings. PostgreSQL 17+.
SET TimeZone = 'UTC';

CREATE TABLE users (
  id          int PRIMARY KEY,
  name        text NOT NULL,
  email       text,                       -- NULL for one user; one duplicate in different case
  country     text,                       -- NULL for one user
  referred_by int REFERENCES users (id),
  signup_date date NOT NULL,
  plan        text NOT NULL               -- free | pro | team
);

CREATE TABLE products (
  id          int PRIMARY KEY,
  name        text NOT NULL,
  category    text NOT NULL,
  price       numeric(10,2) NOT NULL,
  launched_on date NOT NULL
);

CREATE TABLE orders (
  id            int PRIMARY KEY,
  user_id       int NOT NULL REFERENCES users (id),
  status        text NOT NULL,            -- placed | shipped | delivered | cancelled | refunded
  created_at    timestamptz NOT NULL,
  discount_code text
);

CREATE TABLE order_items (
  order_id   int REFERENCES orders (id),
  product_id int REFERENCES products (id),
  quantity   int NOT NULL,
  unit_price numeric(10,2) NOT NULL,      -- price paid, may differ from the list price
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE payments (
  id       int PRIMARY KEY,
  order_id int NOT NULL REFERENCES orders (id),
  amount   numeric(10,2) NOT NULL,
  method   text NOT NULL,                 -- card | paypal | gift_card
  status   text NOT NULL,                 -- succeeded | failed | refunded
  paid_at  timestamptz NOT NULL
);

CREATE TABLE events (
  id          int PRIMARY KEY,
  user_id     int NOT NULL REFERENCES users (id),
  event_type  text NOT NULL,              -- login | page_view | add_to_cart | checkout | purchase
  occurred_at timestamptz NOT NULL,
  page        text,
  properties  jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE employees (
  id         int PRIMARY KEY,
  name       text NOT NULL,
  department text NOT NULL,
  manager_id int REFERENCES employees (id),
  salary     numeric(10,2),               -- NULL for a contractor
  hired_on   date NOT NULL
);

CREATE TABLE subscriptions (
  id            int PRIMARY KEY,
  user_id       int NOT NULL REFERENCES users (id),
  plan          text NOT NULL,
  monthly_price numeric(10,2) NOT NULL,
  started_on    date NOT NULL,
  ended_on      date                       -- NULL while active; exclusive end
);

CREATE TABLE bookings (
  id        int PRIMARY KEY,
  room      text NOT NULL,
  booked_by int NOT NULL REFERENCES employees (id),
  starts_at timestamptz NOT NULL,
  ends_at   timestamptz NOT NULL
);
