import { useEffect, useState } from "react";
import api from "./services/api";

export default function App() {
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setState({ loading: false, error: null, data: res.data }))
      .catch((err) =>
        setState({
          loading: false,
          error: err.response?.data?.database
            ? `Database: ${err.response.data.database}`
            : err.message,
          data: null,
        })
      );
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Luxe Store</h1>

      {state.loading && <p className="text-gray-500">Checking API connection...</p>}

      {state.error && (
        <p className="rounded bg-red-100 px-4 py-2 text-red-700">
          API error: {state.error}
        </p>
      )}

      {state.data && (
        <p className="rounded bg-green-100 px-4 py-2 text-green-700">
          API connected. Database: {state.data.database}
        </p>
      )}
    </main>
  );
}
