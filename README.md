# Reviewer Queue

Internal ops tool for reviewing compliance submissions.

## Running locally

```bash
make install   # first time only
make dev       # starts backend + frontend together
```

Backend runs at `http://localhost:8000`, frontend at `http://localhost:5173`. Press `Ctrl+C` to stop both.

### Manual setup (if you prefer)

**Backend** (Python 3.11+):

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend**:

```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
make test
```