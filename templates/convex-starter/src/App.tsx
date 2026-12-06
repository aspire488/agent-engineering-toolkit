import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../convex/_generated/api";

export default function App() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  if (isLoading) return <p>Loading...</p>;
  if (!isAuthenticated)
    return (
      <p>
        Not signed in. This starter ships without an auth provider: configure one (Convex Auth, Clerk, WorkOS or Auth0, see
        docs.convex.dev/auth) and wrap the app in its provider. No tasks are shown until then.
      </p>
    );
  return <Tasks />;
}

function Tasks() {
  const tasks = useQuery(api.tasks.list);
  const add = useMutation(api.tasks.add);
  const setDone = useMutation(api.tasks.setDone);
  const remove = useMutation(api.tasks.remove);
  const [title, setTitle] = useState("");
  return (
    <main>
      <h1>Tasks</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void add({ title }).then(() => setTitle(""));
        }}
      >
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task" />
        <button>Add</button>
      </form>
      <ul>
        {tasks?.map((t) => (
          <li key={t._id}>
            <label>
              <input type="checkbox" checked={t.done} onChange={(e) => void setDone({ id: t._id, done: e.target.checked })} />
              {t.title}
            </label>{" "}
            <button onClick={() => void remove({ id: t._id })}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
