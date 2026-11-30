# Seed data

The Docker MySQL initialization reads `../seed.sql` from the database directory root. That file seeds 44 airports and 15 routes. After MySQL and Redis become healthy, `backend/app/main.py` generates 60 days of dated demo flights for three sample carriers, three cabin fares, and 60 seats per flight instance. It also seeds a demo customer, a coupon, a promotion, policy documents, and the demo admin account. Flight inventory is generated only when the `flights` table is empty.
