The included original UI is retained. To connect it to this backend, import `{api, socket}` from `./lib/realtime.js` in `App.jsx` and:
1. On mount, call `api("/state")` and hydrate the dashboard state.
2. Subscribe to `socket.on("state:updated", ({data}) => setDb(data))`; unsubscribe on unmount.
3. Replace the demo login handler with `POST /auth/login` using `{identifier, password}`, store `result.token` in `localStorage` as `ironpulse-token`, then set the role-specific screen.
4. Replace registration with `POST /auth/register`; store the returned token and display the returned `user.memberId` and `user.token` in the QR pass.
5. Replace gate local logic with `POST /gate/scan` using `{token}`.
6. For admin state mutations, `PUT /state` with `{data: updatedState}`. The API broadcasts the committed state to all connected clients.

The previous local-only UI source is retained unchanged in `App.jsx` so you can review it while wiring the API. See README for API contracts and important authorization limitations.
