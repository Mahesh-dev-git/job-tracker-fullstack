using JobTrackerAPI.DTOs;
using JobTrackerAPI.Interface;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using JobTrackerAPI.Models.Gemini;

namespace JobTrackerAPI.Services
{
    public class AIService : IAIService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public AIService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        public async Task<AIAnalysisResponseDto> AnalyzeJobDescriptionAsync(JobDescriptionRequestDto request)
        {
            // Create Prompt
            var prompt = @"
Analyze the following job description.

Return ONLY valid JSON in this format:

{
  ""summary"": """",
  ""requiredSkills"": [],
  ""missingSkills"": [],
  ""experience"": """",
  ""recommendation"": """"
}

Job Description:

" + request.JobDescription;

            // 1. Try Gemini (main model, then fallback model)
            var aiText = await TryGeminiAsync(prompt);

            // 2. If Gemini failed, try Groq
            if (aiText == null)
            {
                aiText = await TryOpenAICompatibleAsync(
                    "Groq",
                    _configuration["Groq:BaseUrl"],
                    _configuration["Groq:ApiKey"],
                    _configuration["Groq:Model"],
                    prompt);
            }

            // 3. All providers failed
            if (aiText == null)
            {
                throw new Exception("AI service is busy right now. Please try again in a minute.");
            }

            var analysis = JsonSerializer.Deserialize<AIAnalysisResponseDto>(
                CleanJson(aiText),
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

            if (analysis == null)
            {
                throw new Exception("Failed to parse AI response.");
            }

            return analysis;
        }

        // Gemini: main model -> fallback model, retry busy errors with backoff
        private async Task<string> TryGeminiAsync(string prompt)
        {
            var apiKey = _configuration["Gemini:ApiKey"];
            var model = _configuration["Gemini:Model"];
            var fallbackModel = _configuration["Gemini:FallbackModel"];

            if (string.IsNullOrWhiteSpace(apiKey) || string.IsNullOrWhiteSpace(model))
            {
                return null;
            }

            var models = new List<string> { model };
            if (!string.IsNullOrWhiteSpace(fallbackModel) && fallbackModel != model)
            {
                models.Add(fallbackModel);
            }

            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = prompt }
                        }
                    }
                }
            };

            var json = JsonSerializer.Serialize(requestBody);

            foreach (var currentModel in models)
            {
                for (int attempt = 1; attempt <= 3; attempt++)
                {
                    using var httpRequest = new HttpRequestMessage(
                        HttpMethod.Post,
                        $"https://generativelanguage.googleapis.com/v1beta/models/{currentModel}:generateContent");

                    // API key in header, not in URL (URLs get logged)
                    httpRequest.Headers.Add("x-goog-api-key", apiKey);
                    httpRequest.Content = new StringContent(json, Encoding.UTF8, "application/json");

                    var response = await _httpClient.SendAsync(httpRequest);
                    var responseJson = await response.Content.ReadAsStringAsync();

                    if (response.IsSuccessStatusCode)
                    {
                        var geminiResponse = JsonSerializer.Deserialize<GeminiResponse>(
                            responseJson,
                            new JsonSerializerOptions
                            {
                                PropertyNameCaseInsensitive = true
                            });

                        var text = geminiResponse?.Candidates?.FirstOrDefault()?
                                                  .Content?.Parts?.FirstOrDefault()?.Text;

                        if (!string.IsNullOrWhiteSpace(text))
                        {
                            return text;
                        }

                        break; // empty answer -> try next model
                    }

                    var status = (int)response.StatusCode;
                    Console.WriteLine($"Gemini {currentModel} attempt {attempt} failed ({status}): {responseJson}");

                    // Busy / rate limited -> wait and retry same model
                    if ((status == 503 || status == 429) && attempt < 3)
                    {
                        await Task.Delay(attempt * 2000);
                        continue;
                    }

                    break; // other errors -> try next model
                }
            }

            return null;
        }

        // Any OpenAI-compatible provider (Groq, Mistral, OpenRouter...)
        private async Task<string> TryOpenAICompatibleAsync(
            string providerName, string baseUrl, string apiKey, string model, string prompt)
        {
            if (string.IsNullOrWhiteSpace(baseUrl) ||
                string.IsNullOrWhiteSpace(apiKey) ||
                string.IsNullOrWhiteSpace(model))
            {
                return null;
            }

            var requestBody = new
            {
                model = model,
                messages = new[]
                {
                    new { role = "user", content = prompt }
                }
            };

            var json = JsonSerializer.Serialize(requestBody);

            for (int attempt = 1; attempt <= 2; attempt++)
            {
                using var httpRequest = new HttpRequestMessage(
                    HttpMethod.Post,
                    $"{baseUrl.TrimEnd('/')}/chat/completions");

                httpRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
                httpRequest.Content = new StringContent(json, Encoding.UTF8, "application/json");

                var response = await _httpClient.SendAsync(httpRequest);
                var responseJson = await response.Content.ReadAsStringAsync();

                if (response.IsSuccessStatusCode)
                {
                    using var doc = JsonDocument.Parse(responseJson);
                    return doc.RootElement
                              .GetProperty("choices")[0]
                              .GetProperty("message")
                              .GetProperty("content")
                              .GetString();
                }

                var status = (int)response.StatusCode;
                Console.WriteLine($"{providerName} {model} attempt {attempt} failed ({status}): {responseJson}");

                if ((status == 503 || status == 429) && attempt < 2)
                {
                    await Task.Delay(2000);
                    continue;
                }

                return null;
            }

            return null;
        }

        // Remove ```json ... ``` fences some models add
        private static string CleanJson(string text)
        {
            text = text.Trim();

            if (text.StartsWith("```"))
            {
                var firstNewLine = text.IndexOf('\n');
                var lastFence = text.LastIndexOf("```");

                if (firstNewLine >= 0 && lastFence > firstNewLine)
                {
                    text = text.Substring(firstNewLine + 1, lastFence - firstNewLine - 1);
                }
            }

            return text.Trim();
        }
    }
}