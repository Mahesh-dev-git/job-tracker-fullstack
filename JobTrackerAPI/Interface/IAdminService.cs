using JobTrackerAPI.DTOs;

namespace JobTrackerAPI.Interface
{
    public interface IAdminService
    {
        Task<List<AdminUserDto>> GetUsers(string? search);
        Task<AdminUserDto?> CreateUser(CreateUserDto dto);              // null = email already exists
        Task<AdminResult> UpdateRole(int id, string role, int currentUserId);
        Task<AdminResult> UpdateStatus(int id, bool isActive, int currentUserId);
    }
}