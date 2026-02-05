import { PDFParse } from 'pdf-parse';

export type DocumentPage = { text: string, num: number };
export type Documents = Record<string, { pages: DocumentPage[] }>;

export async function POST({ request }) {

	const form = await request.formData();
	const files = form.getAll('files');

	if (!files.length) {
		return new Response('No files', { status: 400 });
	}

	const results: Documents = {};

	for (const entry of files) {

		if (!(entry instanceof File)) continue;

		const name = entry.name;
		const buffer = Buffer.from(await entry.arrayBuffer());
		const parser = new PDFParse({ data: buffer });
		const result = await parser.getText();

		results[name] = { pages: [] }

		for (const page of result.pages) {
			results[name].pages.push(page);
		}

		await parser.destroy();

	}

	return new Response(JSON.stringify({ data: results }), {
		headers: { 'Content-Type': 'application/json' }
	});

}
