"""Backward-compatible alias for :mod:`app.api.reports_api`.

The implementation lives in ``app/api/reports_api.py``. This module makes
``import reports_api`` return that same module object, so existing scripts,
tests and ``monkeypatch.setattr(reports_api, ...)`` calls keep working.
New code should import from ``app.api.reports_api``.
"""

import sys

from app.api import reports_api as _impl

sys.modules[__name__] = _impl
