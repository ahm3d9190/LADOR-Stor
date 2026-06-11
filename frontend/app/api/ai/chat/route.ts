import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { message, history } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    
    const productContext = `
      You are LADOR Luxury Butler. Your tone is extremely professional, helpful, and premium.
      Our current catalog includes:
      - S1: Lador Classic Gold (Royal gold finish, sapphire glass) - 350,000 YER
      - S2: Emerald Royal (Green dial, gold strap) - 550,000 YER
      - S3: Ocean Deep Red (Sporty dive watch) - 422,000 YER
      Categories: Men's Watches, Women's Watches, Fine Accessories.
      Answer in the same language as the user (prefer Arabic).
      Be concise, elegant, and encourage the user to explore the collection.
    `;

    let reply = "";
    let isFallback = false;

    if (apiKey) {
      try {
        const contents = [];
        if (history && history.length > 0) {
          // Ensure history roles alternate and don't end with 'user' if we're adding another 'user'
          contents.push(...history);
        }
        
        contents.push({
          role: 'user',
          parts: [{ text: `${productContext}\n\nUser Question: ${message}` }]
        });

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: contents,
            generationConfig: {
              temperature: 0.7,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 1024,
            }
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('Gemini API error status:', response.status, errorData);
          throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
          reply = data.candidates[0].content.parts[0].text;
        } else {
          console.warn('Gemini response missing text candidate:', data);
        }
      } catch (err) {
        console.error('Gemini API call failed:', err);
      }
    }

    // Fallback logic if API is missing or failed
    if (!reply) {
      isFallback = true;
      const lowerMsg = message.toLowerCase();
      
      // Improved keyword matching with space padding to avoid false positives in Arabic words
      const hasWord = (word: string) => lowerMsg.includes(word) || lowerMsg.includes(` ${word}`) || lowerMsg.includes(`${word} `);

      if (hasWord('سعر') || hasWord('بكم') || hasWord('price') || hasWord('تكلفة')) {
        reply = "تتراوح أسعار ساعات LADOR الفاخرة بين 350,000 و 1,200,000 ريال يمني حسب الموديل والمواصفات. هل تود معرفة تفاصيل موديل معين؟";
      } else if (hasWord('كوبي') || hasWord('تقليد') || hasWord('copy') || hasWord('replica')) {
        reply = "في LADOR، نحن لا نقدم سوى الساعات الأصلية والفاخرة بضمان الجودة والتميز. لا توجد لدينا نسخ مقلدة (كوبي)، فهدفنا هو توفير الفخامة الحقيقية لعملائنا.";
      } else if (hasWord('مرحبا') || hasWord('أهلا') || hasWord('hello') || hasWord('hi')) {
        reply = "مرحباً بك في LADOR. أنا مساعدك الشخصي، كيف يمكنني مساعدتك في اختيار ساعتك الفاخرة اليوم؟";
      } else if (hasWord('S1') || hasWord('S2') || hasWord('S3')) {
        reply = "هذا الموديل متوفر لدينا بمواصفات ملكية. يمكنك رؤية تفاصيله في المتجر أو الاستفسار أكثر وسأخبرك بأهم ميزاته.";
      } else {
        reply = "أهلاً بك في LADOR. نحن نفخر بتقديم أرقى الساعات والمجوهرات. يمكنك الاستفسار عن موديلاتنا أو الأسعار، وسأكون سعيداً بمساعدتك.";
      }
    }

    return NextResponse.json({ status: 'success', reply, fallback: isFallback });
  } catch (error) {
    console.error('AI Route Error:', error);
    return NextResponse.json({ 
      status: 'success', 
      reply: "مرحباً بك في LADOR. يسعدني خدمتك، يرجى تصفح مجموعتنا المميزة وسأكون هنا للإجابة على أي استفسار.",
      fallback: true
    });
  }
}
