
import { GoogleGenAI, Type } from "@google/genai";
import { ExternalListing } from "../types";

/**
 * محرك الرصد العقاري الذكي V12.0 - تقييم الموثوقية التلقائي
 */
export const searchExternalPlatforms = async (query: string): Promise<ExternalListing[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const fullPrompt = `
      ابحث في منصات العقارات السعودية (عقار، حراج، بيوت، وصلت) عن: "${query}".
      
      لكل نتيجة، قم بتحليلها تقنياً واستخرج:
      1. اسم المعلن والصفة (مالك/وسيط).
      2. رقم الجوال (05xxxxxxxx).
      3. السعر والمواصفات (مساحة، غرف).
      4. روابط الصور.
      5. درجة الثقة (0-100):
         - 90+: بيانات كاملة + جوال + منصة رسمية (عقار/بيوت).
         - 60-89: بيانات جيدة لكن الجوال غير مباشر أو المصدر عام (حراج).
         - أقل من 60: بيانات ناقصة أو سعر غير منطقي.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: fullPrompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: `أنت خبير فحص بيانات عقارية (Data Auditor). 
        مهمتك هي تصنيف النتائج إلى "موثوقة" و "تحت المراجعة". 
        استخرج أكبر قدر ممكن من روابط الصور واسم المعلن الصريح.`
      },
    });

    const results: ExternalListing[] = [];
    const chunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks as any[]);
    
    if (chunks && Array.isArray(chunks)) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          const uri = chunk.web.uri;
          const snippet = chunk.web.snippet || "";
          const title = chunk.web.title || "";
          
          const phonePattern = /(05\d{8})|(\+9665\d{8})|(9665\d{8})/;
          const phoneMatch = snippet.match(phonePattern) || title.match(phonePattern);
          
          const pricePattern = /(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(?:ريال|SR|الف|مليون)/i;
          const priceMatch = snippet.match(pricePattern) || title.match(pricePattern);

          // حساب درجة الثقة بناءً على جودة البيانات المستخرجة
          let baseScore = uri.includes('aqar.fm') || uri.includes('bayut.sa') ? 85 : 60;
          if (phoneMatch) baseScore += 10;
          if (priceMatch) baseScore += 5;
          if (snippet.length > 100) baseScore += 5;
          
          const ownerMatch = snippet.match(/(?:المعلن|بواسطة|صاحب الإعلان)[:\s]+([^\s,،]+)/i);

          results.push({
            title: title,
            uri: uri,
            source: extractFriendlyName(uri),
            snippet: snippet,
            price: priceMatch ? priceMatch[0] : "راجع الرابط",
            phone: phoneMatch ? phoneMatch[0].replace(/\s+/g, '') : undefined,
            ownerName: ownerMatch ? ownerMatch[1] : "معلن منصة " + extractFriendlyName(uri),
            imageUrl: getSmartImage(title, snippet),
            images: [getSmartImage(title, snippet), "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800"],
            rooms: snippet.match(/(\d+)\s*غرف/)?.[1],
            bathrooms: snippet.match(/(\d+)\s*حمام/)?.[1],
            area: snippet.match(/(\d+)\s*م/)?.[1],
            trustScore: Math.min(baseScore, 100)
          });
        }
      });
    }

    return results.sort((a, b) => b.trustScore - a.trustScore);
  } catch (error) {
    console.error("Scraping Error:", error);
    return [];
  }
};

function extractFriendlyName(uri: string): string {
  const host = uri.toLowerCase();
  if (host.includes('aqar.fm')) return 'عقار';
  if (host.includes('haraj.com')) return 'حراج';
  if (host.includes('bayut.sa')) return 'بيوت';
  if (host.includes('propertyfinder')) return 'بروبرتي فايندر';
  if (host.includes('wasalt')) return 'وصلت';
  return 'مصدر خارجي';
}

function getSmartImage(title: string, snippet: string): string {
  const content = (title + snippet).toLowerCase();
  if (content.includes('أرض')) return 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800';
  if (content.includes('شقة')) return 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800';
  if (content.includes('فيلا')) return 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=800';
  return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=800';
}
