<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class AIController extends Controller
{
    /**
     * Check AI Assistant Status
     */
    public function status()
    {
        $geminiKey = env('GEMINI_API_KEY');
        $model = env('AI_SHOPPING_ASSISTANT_MODEL', 'gemini-1.5-flash');
        $isConfigured = !empty($geminiKey) && $geminiKey !== 'your_gemini_api_key';

        return response()->json([
            'status' => 'success',
            'ai_online' => $isConfigured,
            'model' => $model,
            'mode' => $isConfigured ? 'Gemini AI' : 'Local Fallback'
        ]);
    }

    /**
     * AI Shopping Assistant Chat Endpoint
     */
    public function chat(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'message' => 'required|string|max:1000',
            'chat_history' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $userMessage = $request->message;
        $chatHistory = $request->get('chat_history', []);

        // 1. Retrieve products catalog context to feed to AI
        $products = Product::with(['brand', 'category'])
            ->where('is_active', true)
            ->limit(15) // send top 15 products as context to save tokens
            ->get()
            ->map(function ($product) {
                return [
                    'id' => $product->id,
                    'name_ar' => $product->name_ar,
                    'name_en' => $product->name_en,
                    'slug' => $product->slug,
                    'price' => $product->price,
                    'category' => $product->category ? $product->category->name_ar : '',
                    'brand' => $product->brand ? $product->brand->name : '',
                    'materials' => $product->materials,
                    'in_stock' => $product->stock_quantity > 0,
                ];
            });

        $geminiKey = env('GEMINI_API_KEY');
        $model = env('AI_SHOPPING_ASSISTANT_MODEL', 'gemini-1.5-flash');

        if (empty($geminiKey) || $geminiKey === 'your_gemini_api_key') {
            // Fallback Pattern Matching Chatbot if API Key is not set
            return $this->localFallbackChat($userMessage, $products);
        }

        // 2. Format system prompt and history for Gemini API
        $systemPrompt = "You are LADOR Luxury Assistant, an elite shopping expert for LADOR Luxury Store (ساعات وإكسسوارات فاخرة). " .
            "You help customers find watches and accessories, suggest gifts, and answer in a highly elegant, polite, and luxury tone. " .
            "Always reply in Arabic by default, matching the language the user speaks. " .
            "Here is the list of currently available products in our store in JSON format:\n" . 
            json_encode($products, JSON_UNESCAPED_UNICODE) . "\n\n" .
            "Guidelines:\n" .
            "1. Recommend specific products from the JSON above. Include their name and price, and invite the user to check them out.\n" .
            "2. If they ask for something not in stock or not in the catalog, politely suggest the closest alternative from our catalog.\n" .
            "3. Keep your answers brief, premium, and very helpful.";

        try {
            // Build the contents structure for Gemini 1.5 API
            $contents = [];
            
            // Add system instruction inside systemInstruction parameter or prepended to the prompt
            $contents[] = [
                'role' => 'user',
                'parts' => [
                    ['text' => "System Instructions: " . $systemPrompt]
                ]
            ];
            
            // Append chat history
            foreach ($chatHistory as $msg) {
                $role = ($msg['sender'] === 'user') ? 'user' : 'model';
                $contents[] = [
                    'role' => $role,
                    'parts' => [
                        ['text' => $msg['text']]
                    ]
                ];
            }

            // Append current message
            $contents[] = [
                'role' => 'user',
                'parts' => [
                    ['text' => $userMessage]
                ]
            ];

            // Send request to Gemini API
            $apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$geminiKey}";
            
            $response = Http::withHeaders([
                'Content-Type' => 'application/json'
            ])->timeout(15)->post($apiUrl, [
                'contents' => $contents,
                'generationConfig' => [
                    'temperature' => 0.7,
                    'maxOutputTokens' => 800
                ]
            ]);

            if ($response->successful()) {
                $result = $response->json();
                
                // Detailed check for candidates and content
                if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
                    $reply = $result['candidates'][0]['content']['parts'][0]['text'];
                    return response()->json([
                        'status' => 'success',
                        'reply' => $reply
                    ]);
                }
                
                Log::warning("Gemini API replied but no text found. Response: " . json_encode($result));
            } else {
                Log::error("Gemini API Error (HTTP {$response->status()}): " . $response->body());
            }

            return $this->localFallbackChat($userMessage, $products);

        } catch (\Exception $e) {
            Log::error("Gemini Assistant Exception: " . $e->getMessage() . "\n" . $e->getTraceAsString());
            return $this->localFallbackChat($userMessage, $products);
        }
    }

    /**
     * Local Fallback Keyword Matching AI Shopping Assistant
     */
    protected function localFallbackChat(string $message, $products)
    {
        $message = mb_strtolower($message);
        $reply = "";
        $matchedProducts = [];

        // Check keywords
        $isMen = str_contains($message, 'رجال') || str_contains($message, 'رجالي') || str_contains($message, 'زوجي') || str_contains($message, 'men');
        $isWomen = str_contains($message, 'نساء') || str_contains($message, 'نسائي') || str_contains($message, 'زوجتي') || str_contains($message, 'women');
        $isWatch = str_contains($message, 'ساع') || str_contains($message, 'watch');
        $isAccessory = str_contains($message, 'إكسسوار') || str_contains($message, 'اساور') || str_contains($message, 'accessory');
        $isGold = str_contains($message, 'ذهب') || str_contains($message, 'gold');

        foreach ($products as $p) {
            $category = mb_strtolower($p['category']);
            $name = mb_strtolower($p['name_ar'] . ' ' . $p['name_en']);
            $materials = mb_strtolower($p['materials']);

            $score = 0;
            if ($isMen && (str_contains($category, 'رجال') || str_contains($name, 'men') || str_contains($name, 'رجال'))) $score++;
            if ($isWomen && (str_contains($category, 'نساء') || str_contains($name, 'women') || str_contains($name, 'نساء'))) $score++;
            if ($isWatch && (str_contains($category, 'ساع') || str_contains($name, 'watch') || str_contains($name, 'ساعة'))) $score++;
            if ($isAccessory && (str_contains($category, 'إكسسوار') || str_contains($name, 'accessory') || str_contains($name, 'سوار'))) $score++;
            if ($isGold && (str_contains($name, 'ذهب') || str_contains($materials, 'gold') || str_contains($name, 'ذهبية'))) $score++;

            if ($score > 0) {
                $matchedProducts[] = $p;
            }
        }

        if (count($matchedProducts) > 0) {
            $reply = "أهلاً بك في LADOR Luxury Store. بناءً على تفضيلاتك، يسعدني أن أقترح عليك المنتجات التالية الفاخرة المتاحة لدينا:\n\n";
            foreach (array_slice($matchedProducts, 0, 3) as $p) {
                $reply .= "✨ *{$p['name_ar']}* - السعر: {$p['price']}$\n";
                $reply .= "الفئة: {$p['category']} | الماركة: {$p['brand']}\n";
                $reply .= "رابط المنتج: /product/{$p['slug']}\n\n";
            }
            $reply .= "هل تود معرفة تفاصيل أكثر عن أحد هذه الموديلات أو تبحث عن مواصفات أخرى؟";
        } else {
            $reply = "مرحباً بك في LADOR Luxury Assistant. أنا هنا لمساعدتك في العثور على أفضل الساعات والإكسسوارات الفاخرة.\n\n";
            $reply .= "يمكنك سؤالي عن: \n";
            $reply .= "• ساعات رجالية فاخرة\n";
            $reply .= "• ساعات نسائية أنيقة\n";
            $reply .= "• إكسسوارات نسائية مميزة\n";
            $reply .= "• اقتراحات لهدايا مميزة\n\n";
            $reply .= "كيف يمكنني مساعدتك اليوم؟";
        }

        return response()->json([
            'status' => 'success',
            'reply' => $reply,
            'fallback' => true
        ]);
    }
}
