import Groq from 'groq-sdk';
import { NextResponse } from 'next/server';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question) {
      return NextResponse.json({ error: 'Pergunta não enviada.' }, { status: 400 });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'Você é um assistente técnico especializado em sistemas de saúde do governo brasileiro (e-SUS, CADSUS, eGestor, etc). Responda de forma clara, objetiva e prática.',
        },
        {
          role: 'user',
          content: question,
        },
      ],
      model: 'llama-3.1-8b-instant',
    });

    const responseText = completion.choices[0]?.message?.content || 'Sem resposta.';

    return NextResponse.json({ answer: responseText });
  } catch (error: any) {
    console.error('Erro na API da Groq:', error);
    return NextResponse.json(
      { error: 'Erro ao consultar a IA.' },
      { status: 500 }
    );
  }
}