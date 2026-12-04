using JobTrackerAPI.Data;
using JobTrackerAPI.DTOs;
using JobTrackerAPI.Interface;
using JobTrackerAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace JobTrackerAPI.Services
{
    public class AdminService : IAdminService
    {
        private readonly AppDbContext _context;

        public AdminService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<AdminUserDto>> GetUsers(string? search)
        {
            var query = _context.Users.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(u => u.Email.Contains(term));
            }

            return await query
                .OrderBy(u => u.Id)
                .Select(u => new AdminUserDto
                {
                    Id = u.Id,
                    Email = u.Email,
                    Role = u.Role,
                    IsActive = u.IsActive,
                    JobCount = _context.Jobs.Count(j => j.UserId == u.Id)
                })
                .ToListAsync();
        }

        public async Task<AdminUserDto?> CreateUser(CreateUserDto dto)
        {
            var email = dto.Email.Trim().ToLower();

            if (await _context.Users.AnyAsync(u => u.Email == email))
                return null;

            var user = new User
            {
                Email = email,
                Password = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = dto.Role,
                IsActive = true
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return new AdminUserDto
            {
                Id = user.Id,
                Email = user.Email,
                Role = user.Role,
                IsActive = user.IsActive,
                JobCount = 0
            };
        }

        public async Task<AdminResult> UpdateRole(int id, string role, int currentUserId)
        {
            // Rule: an admin cannot remove their own admin role (prevents lock-out)
            if (id == currentUserId && role != "Admin")
                return AdminResult.NotAllowed;

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
            if (user == null)
                return AdminResult.NotFound;

            user.Role = role;
            await _context.SaveChangesAsync();

            return AdminResult.Success;
        }

        public async Task<AdminResult> UpdateStatus(int id, bool isActive, int currentUserId)
        {
            // Rule: an admin cannot disable their own account
            if (id == currentUserId && !isActive)
                return AdminResult.NotAllowed;

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
            if (user == null)
                return AdminResult.NotFound;

            user.IsActive = isActive;
            await _context.SaveChangesAsync();

            return AdminResult.Success;
        }
    }
}