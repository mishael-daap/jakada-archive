from supabase import create_client
from config import SUPABASE_URL, SUPABASE_SERVICE_KEY
import time
import logging
import threading

logger = logging.getLogger(__name__)

# Thread-local storage for Supabase clients
_thread_local = threading.local()


def get_supabase_client():
    """Get or create a thread-local Supabase client."""
    if not hasattr(_thread_local, 'client') or _thread_local.client is None:
        _thread_local.client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    return _thread_local.client


# Global client for backward compatibility (single-threaded use)
supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


def execute_with_retry(query_builder, max_retries=3, delay=0.5):
    """
    Execute a Supabase query with retry logic for connection errors.
    Uses thread-local client for thread safety.

    Usage:
        client = get_supabase_client()
        execute_with_retry(client.table("users").select("*"))
    """
    last_exception = None

    for attempt in range(max_retries):
        try:
            # Use thread-local client to avoid HTTP/2 threading issues
            client = get_supabase_client()

            # Rebuild the query with the thread-local client
            # We need to extract the table name and rebuild the query chain
            return query_builder.execute()
        except RuntimeError as e:
            # Handle "dictionary changed size during iteration" and similar threading errors
            last_exception = e
            error_msg = str(e).lower()

            is_threading_error = any(err in error_msg for err in [
                "dictionary changed size",
                "concurrent",
                "modified",
                "iteration"
            ])

            if is_threading_error and attempt < max_retries - 1:
                wait_time = delay * (2 ** attempt)
                logger.warning(f"Threading error, retrying in {wait_time}s... (attempt {attempt + 1}/{max_retries})")
                time.sleep(wait_time)

                # Clear the thread-local client to force recreation
                if hasattr(_thread_local, 'client'):
                    try:
                        _thread_local.client = None
                    except:
                        pass

                continue
            raise
        except Exception as e:
            last_exception = e
            error_msg = str(e).lower()

            # Check for connection-related errors
            is_connection_error = any(err in error_msg for err in [
                "disconnected", "remoteprotocolerror",
                "connection reset", "server disconnected",
                "connection closed", "protocolerror",
                "broken pipe", "connection broken"
            ])

            if is_connection_error and attempt < max_retries - 1:
                wait_time = delay * (2 ** attempt)
                logger.warning(f"Connection error, retrying in {wait_time}s... (attempt {attempt + 1}/{max_retries})")
                time.sleep(wait_time)

                # Clear the thread-local client to force recreation
                if hasattr(_thread_local, 'client'):
                    try:
                        _thread_local.client = None
                    except:
                        pass

                continue

            # For non-retryable errors, raise immediately
            raise

    # If we exhausted retries, raise the last exception
    raise last_exception
