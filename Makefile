dev-server:
	cd server && npm run dev

dev-client:
	cd client && npm run dev

seed:
	cd server && node db/seed.js

test:
	cd server && npm test

docker-up:
	docker-compose up --build

docker-down:
	docker-compose down
