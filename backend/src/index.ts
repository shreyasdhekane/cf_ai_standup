import { DurableObject } from 'cloudflare:workers';
export class StandupSession extends DurableObject<Env> {
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
	}

	async addStandup(entry: { date: string; input: string; summary: string }) {
		const history: (typeof entry)[] = (await this.ctx.storage.get('history')) ?? [];
		history.push(entry);
		await this.ctx.storage.put('history', history);
		return history;
	}

	async getHistory(): Promise<{ date: string; input: string; summary: string }[]> {
		return (await this.ctx.storage.get('history')) ?? [];
	}

	async clearHistory() {
		await this.ctx.storage.delete('history');
		return [];
	}
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		const corsHeaders = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
		};

		if (request.method === 'OPTIONS') {
			return new Response(null, { headers: corsHeaders });
		}

		// Get Durable Object stub by user session (default: "default-user")
		const sessionId = url.searchParams.get('session') ?? 'default-user';
		const stub = env.STANDUP_SESSION.get(env.STANDUP_SESSION.idFromName(sessionId)) as DurableObjectStub<StandupSession>;

		// POST /standup — generate a standup summary
		if (url.pathname === '/standup' && request.method === 'POST') {
			const { input } = (await request.json()) as { input: string };

			if (!input?.trim()) {
				return new Response(JSON.stringify({ error: 'No input provided' }), {
					status: 400,
					headers: { ...corsHeaders, 'Content-Type': 'application/json' },
				});
			}

			const history = await stub.getHistory();
			const recentHistory = history
				.slice(-5)
				.map((h: { date: string; input: string; summary: string }) => `Date: ${h.date}\nSummary: ${h.summary}`)
				.join('\n\n');

			const systemPrompt = `You are a helpful engineering standup assistant.  Generate a clean, professional standup update in this exact format:

✅ Yesterday
• [what was done]

🔨 Today  
• [what will be done]

🚧 Blockers
• [any blockers, or "None"]

Be concise and specific. Use the user's exact words/tasks as input.
${recentHistory ? `\nContext from previous standups:\n${recentHistory}` : ''}`;

			// Call  API
			const aiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${env.GROQ_API_KEY}`,
				},
				body: JSON.stringify({
					model: 'llama-3.3-70b-versatile',
					max_tokens: 512,
					messages: [
						{ role: 'system', content: systemPrompt },
						{ role: 'user', content: input },
					],
				}),
			});
			const aiData = (await aiResponse.json()) as any;
			console.log('AI Response:', JSON.stringify(aiData));

			const summary = aiData.choices?.[0]?.message?.content ?? 'Failed to generate summary.';
			const entry = {
				date: new Date().toISOString().split('T')[0],
				input,
				summary,
			};

			const updatedHistory = await stub.addStandup(entry);

			return new Response(JSON.stringify({ summary, history: updatedHistory }), {
				headers: { ...corsHeaders, 'Content-Type': 'application/json' },
			});
		}

		// GET /history — fetch past standups
		if (url.pathname === '/history' && request.method === 'GET') {
			const history = await stub.getHistory();
			return new Response(JSON.stringify({ history }), {
				headers: { ...corsHeaders, 'Content-Type': 'application/json' },
			});
		}

		// DELETE— clear history
		if (url.pathname === '/history' && request.method === 'DELETE') {
			await stub.clearHistory();
			return new Response(JSON.stringify({ message: 'History cleared' }), {
				headers: { ...corsHeaders, 'Content-Type': 'application/json' },
			});
		}

		return new Response('cf_ai_standup API — POST /standup | GET /history', {
			headers: corsHeaders,
		});
	},
} satisfies ExportedHandler<Env>;
