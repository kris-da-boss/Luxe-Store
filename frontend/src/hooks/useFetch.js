import { useEffect, useState } from "react";
import getErrorMessage from "../utils/errorMessage";

// Runs a request and tracks its loading and error state.
// retry() runs it again (used by the "Try again" button).
export default function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ data: null, loading: true, error: null });

    fetcher()
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((err) =>
        !cancelled && setState({ data: null, loading: false, error: getErrorMessage(err) })
      );

    // Ignore the answer if the page changed before it arrived
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
