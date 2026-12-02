using JobTrackerAPI.DTOs;

namespace JobTrackerAPI.Interface
{
    public interface IAIService
    {
        Task<AIAnalysisResponseDto> AnalyzeJobDescriptionAsync(
            JobDescriptionRequestDto request);


    }
}
