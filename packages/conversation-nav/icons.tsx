export function Icon({
	name,
}: {
	name:
		| "search"
		| "bookmark"
		| "close"
		| "arrow"
		| "check"
		| "settings"
		| "back"
		| "top"
		| "bottom"
		| "history"
		| "help"
		| "clear"
		| "reset"
		| "image";
}) {
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{name === "image" ? (
				<>
					<rect x="3" y="4" width="18" height="16" rx="2" />
					<circle cx="8" cy="9" r="1.5" />
					<path d="m3 17 5-5 4 4 3-3 6 6" />
				</>
			) : name === "reset" ? (
				<path d="M3 10a9 9 0 1 1 2.6 8M3 4v6h6" />
			) : name === "help" ? (
				<>
					<circle cx="12" cy="12" r="9" />
					<path d="M9.2 9a2.9 2.9 0 0 1 5.6 1c0 2-2.8 2-2.8 4m0 3h.01" />
				</>
			) : name === "clear" ? (
				<>
					<circle cx="12" cy="12" r="8" />
					<path d="m9 9 6 6m0-6-6 6" />
				</>
			) : name === "history" ? (
				<>
					<path d="M3 11a9 9 0 1 1 2.5 7M3 5v6h6" />
					<path d="M12 7v5l3 2" />
				</>
			) : name === "top" ? (
				<path d="M5 4h14M12 20V8m-5 5 5-5 5 5" />
			) : name === "bottom" ? (
				<path d="M5 20h14M12 4v12m-5-5 5 5 5-5" />
			) : name === "back" ? (
				<path d="M19 12H5m5-5-5 5 5 5" />
			) : name === "settings" ? (
				<>
					<path d="M10 2h4l.5 2.2 1.7.7 2-1.2 2.1 2.1-1.2 2 .7 1.7L22 10v4l-2.2.5-.7 1.7 1.2 2-2.1 2.1-2-1.2-1.7.7L14 22h-4l-.5-2.2-1.7-.7-2 1.2-2.1-2.1 1.2-2-.7-1.7L2 14v-4l2.2-.5.7-1.7-1.2-2 2.1-2.1 2 1.2 1.7-.7L10 2Z" />
					<circle cx="12" cy="12" r="3.2" />
				</>
			) : name === "search" ? (
				<>
					<circle cx="10.75" cy="10.75" r="6.75" />
					<path d="m16 16 4 4" />
				</>
			) : name === "bookmark" ? (
				<path d="M6 20V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15l-6-4z" />
			) : name === "close" ? (
				<path d="m6 6 12 12M18 6 6 18" />
			) : name === "check" ? (
				<path d="m5 12 4 4L19 6" />
			) : (
				<path d="M5 12h14m-5-5 5 5-5 5" />
			)}
		</svg>
	);
}
