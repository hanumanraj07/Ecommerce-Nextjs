"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

export default function CsrDemoPage() {
	// false during SSR and hydration, true once running on the client
	const isClient = useSyncExternalStore(subscribe, () => true, () => false);
	const [renderedAt] = useState(() => Date.now());

	return (
		<div>
			<h1>CSR demo</h1>
			<p>
				Rendered at:{" "}
				{!isClient
					? "Waiting for client JavaScript…"
					: new Date(renderedAt).toLocaleString()}
			</p>
		</div>
	);
}