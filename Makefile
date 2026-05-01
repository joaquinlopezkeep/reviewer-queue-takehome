.PHONY: dev install test

dev:
	@trap 'kill 0' SIGINT; \
	(cd backend && .venv/bin/uvicorn app.main:app --reload) & \
	(cd frontend && npm run dev) & \
	wait

install:
	cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
	cd frontend && npm install

test:
	cd backend && .venv/bin/pytest -v
	cd frontend && npm test
