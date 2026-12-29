const pattern = (query) => new RegExp('(' + query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i');

export function findMatches(messages, query) {
if (!query.trim()) return [];
const re = pattern(query);
return messages.filter((m) => m.type === 'text' && !m.deletedAt && re.test(m.text)).map((m) => m.id).reverse();
}

export function splitText(text, query) {
if (!query.trim()) return [{ text, hit: false }];
return text.split(pattern(query)).map((part, i) => ({ text: part, hit: i % 2 === 1 })).filter((p) => p.text);
}
