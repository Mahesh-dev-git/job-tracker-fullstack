using JobTrackerAPI.DTOs;
using JobTrackerAPI.Interface;
//using JobTrackerAPI.Models.OpenAI;
//using System.Net.Http.Headers;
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
            var apiKey = _configuration["Gemini:ApiKey"];
            var model = _configuration["Gemini:Model"];
            var fallbackModel = _configuration["Gemini:FallbackModel"];

            // Models to try: main first, then fallback (if set and different)
            var models = new List<string> { model };
            if (!string.IsNullOrWhiteSpace(fallbackModel) && fallbackModel != model)
            {
                models.Add(fallbackModel);
            }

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

            var requestBody = new
            {
                contents = new[]
    {
        new
        {
            parts = new[]
            {
                new
                {
                    text = prompt
                }
            }
        }
    }
            };

            // Convert object to JSON
            var json = JsonSerializer.Serialize(requestBody);

            string responseJson = null;
            bool success = false;

            // Try each model; retry busy errors with backoff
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
                    responseJson = await response.Content.ReadAsStringAsync();

                    if (response.IsSuccessStatusCode)
                    {
                        success = true;
                        break;
                    }

                    var status = (int)response.StatusCode;
                    Console.WriteLine($"Gemini {currentModel} attempt {attempt} failed ({status}): {responseJson}");

                    // Busy / rate limited -> wait and retry
                    if (status == 503 || status == 429)
                    {
                        if (attempt < 3)
                        {
                            await Task.Delay(attempt * 2000);
                        }
                        continue;
                    }

                    // Model not available -> try next model
                    if (status == 404)
                    {
                        break;
                    }

                    // Any other error (bad key, bad request) -> no point retrying
                    throw new Exception("AI analysis failed. Please try again later.");
                }

                if (success)
                {
                    break;
                }
            }

            if (!success)
            {
                throw new Exception("AI service is busy right now. Please try again in a minute.");
            }

            // Deserialize Gemini response
            var geminiResponse = JsonSerializer.Deserialize<GeminiResponse>(
                responseJson,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

            if (geminiResponse == null ||
                geminiResponse.Candidates == null ||
                geminiResponse.Candidates.Count == 0)
            {
                throw new Exception("No response received from Gemini.");
            }

            // Extract AI response text
            var aiText = geminiResponse.Candidates[0]
                                       .Content
                                       .Parts[0]
                                       .Text;

            var analysis = JsonSerializer.Deserialize<AIAnalysisResponseDto>(
     aiText,
     new JsonSerializerOptions
     {
         PropertyNameCaseInsensitive = true
     });

            if (analysis == null)
            {
                throw new Exception("Failed to parse Gemini response.");
            }

            return analysis;
        }
    }
}