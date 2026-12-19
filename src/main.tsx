import { createRouter } from "@solidjs/router";
import { render } from "@solidjs/web";
import { Errored, Loading, lazy } from "solid-js";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Place from "./pages/Place";
import "./styles.css";

const Router = createRouter({
	routes: [
		{ path: "/", component: Home },
		{ path: "/places/:id", component: Place },
		{ path: "/saved", component: lazy(() => import("./pages/Saved")) },
		{ path: "/settings", component: lazy(() => import("./pages/Settings")) },
		{ path: "/add", component: lazy(() => import("./pages/AddPlace")) },
		{ path: "/admin", component: lazy(() => import("./pages/Admin")) },
		{ path: "*404", component: NotFound },
	],
});

const root = document.getElementById("app");
if (!root) throw new Error("#app is missing from index.html");

render(
	() => (
		<Router>
			{(props) => (
				<Errored
					fallback={<p class="p-4">Something went wrong. Reload the page.</p>}
				>
					<Loading fallback={<p class="p-4">Loading…</p>}>
						{props.children}
					</Loading>
				</Errored>
			)}
		</Router>
	),
	root,
);
