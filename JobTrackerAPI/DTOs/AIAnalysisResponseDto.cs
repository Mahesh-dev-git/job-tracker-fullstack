namespace JobTrackerAPI.DTOs
{
    public class AIAnalysisResponseDto
    {
        public string Summary { get; set; } = string.Empty;

        public List<string> RequiredSkills { get; set; } = new();

        public List<string> MissingSkills { get; set; } = new();

        public string Experience { get; set; } = string.Empty;

        public string Recommendation { get; set; } = string.Empty;

    }
}
