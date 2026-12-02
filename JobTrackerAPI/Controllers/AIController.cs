using JobTrackerAPI.DTOs;
using JobTrackerAPI.Interface;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JobTrackerAPI.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AIController : ControllerBase
    {
        private readonly IAIService _aiService;

        public AIController(IAIService aiService)
        {
            _aiService = aiService;
        }

        [HttpPost("analyze-job")]
        public async Task<IActionResult> AnalyzeJob(
            JobDescriptionRequestDto request)
        {
            var result = await _aiService.AnalyzeJobDescriptionAsync(request);

            return Ok(result);
        }
    }
}