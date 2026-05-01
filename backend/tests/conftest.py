import pytest
import app.main as main_module


@pytest.fixture(autouse=True)
def reset_state():
    main_module._reset_items()
    yield
