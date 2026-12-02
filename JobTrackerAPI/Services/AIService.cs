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
            // Read OpenAI configuration
            //  var apiKey = _configuration["OpenAI:ApiKey"];
            //   var model = _configuration["OpenAI:Model"];


            var apiKey = _configuration["Gemini:ApiKey"];
            var model = _configuration["Gemini:Model"];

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

            // Create request object
            //    var requestBody = new
            //{
            //    model = model,
            // //     messages = new[]
            //      {
            //   /        new
            //      {
            //             role = "user",
            //content = prompt
            //     /  }
            ////          }
            //     };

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

            var content = new StringContent(
    json,
    Encoding.UTF8,
    "application/json");

            //   _httpClient.DefaultRequestHeaders.Clear();

            //     _httpClient.DefaultRequestHeaders.Authorization =
            //         new AuthenticationHeaderValue("Bearer", apiKey);

            //var response = await _httpClient.PostAsync(
            //   
            //   content);


            // Send request to Gemini
            var response = await _httpClient.PostAsync(
                $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}",
                content);

            // Read the response
            var responseJson = await response.Content.ReadAsStringAsync();

            Console.WriteLine(responseJson);

            // Check for API errors
            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(responseJson);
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