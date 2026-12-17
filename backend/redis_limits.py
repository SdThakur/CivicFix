"""Backward-compatible alias for :mod:`app.core.redis_limits`.

New code should import from ``app.core.redis_limits``.
"""

import sys

from app.core import redis_limits as _impl

sys.modules[__name__] = _impl
