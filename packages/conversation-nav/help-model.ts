function normalizeHelp(text: string): string {
	return text
		.normalize("NFKC")
		.toLocaleLowerCase()
		.replace(/\b(?:ctrl|ctl)\b/g, "control")
		.replace(/\bcmd\b|⌘/g, "command")
		.replace(/\balt\b/g, "option")
		.replace(/\s*\+\s*/g, "+")
		.replace(/([a-z0-9])([\u3400-\u9fff])/g, "$1 $2")
		.replace(/([\u3400-\u9fff])([a-z0-9])/g, "$1 $2")
		.replace(/\s+/g, " ")
		.trim();
}
export function helpMatches(query: string, title: string, body: string): boolean {
	const text = normalizeHelp(`${title} ${body}`);
	return normalizeHelp(query)
		.split(" ")
		.filter(Boolean)
		.every((term) => text.includes(term));
}
