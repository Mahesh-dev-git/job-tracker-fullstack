using JobTrackerAPI.DTOs;
using JobTrackerAPI.Interface;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JobTrackerAPI.Controllers
{
    [ApiController]
    [Route("api/admin/users")]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        }

        // GET api/admin/users?search=mahi
        [HttpGet]
        public async Task<IActionResult> GetUsers(string? search)
        {
            var users = await _adminService.GetUsers(search);
            return Ok(users);
        }

        // POST api/admin/users
        [HttpPost]
        public async Task<IActionResult> CreateUser(CreateUserDto dto)
        {
            var user = await _adminService.CreateUser(dto);

            if (user == null)
                return Conflict("Email is already registered");

            return CreatedAtAction(nameof(GetUsers), null, user);
        }

        // PUT api/admin/users/5/role
        [HttpPut("{id}/role")]
        public async Task<IActionResult> UpdateRole(int id, UpdateRoleDto dto)
        {
            var result = await _adminService.UpdateRole(id, dto.Role, GetUserId());

            return result switch
            {
                AdminResult.NotFound => NotFound(),
                AdminResult.NotAllowed => BadRequest("You cannot remove your own admin role"),
                _ => NoContent()
            };
        }

        // PUT api/admin/users/5/status
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, UpdateStatusDto dto)
        {
            var result = await _adminService.UpdateStatus(id, dto.IsActive, GetUserId());

            return result switch
            {
                AdminResult.NotFound => NotFound(),
                AdminResult.NotAllowed => BadRequest("You cannot disable your own account"),
                _ => NoContent()
            };
        }
    }
}