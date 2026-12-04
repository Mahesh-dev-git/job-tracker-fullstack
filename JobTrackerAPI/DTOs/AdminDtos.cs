using System.ComponentModel.DataAnnotations;

namespace JobTrackerAPI.DTOs
{
    // OUT: what the admin table shows (no password!)
    public class AdminUserDto
    {
        public int Id { get; set; }
        public string Email { get; set; }
        public string Role { get; set; }
        public bool IsActive { get; set; }
        public int JobCount { get; set; }
    }

    // IN: create-user form
    public class CreateUserDto
    {
        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email format")]
        public string Email { get; set; }

        [Required(ErrorMessage = "Password is required")]
        [MinLength(6, ErrorMessage = "Password must be at least 6 characters")]
        public string Password { get; set; }

        [Required]
        [RegularExpression("User|Admin", ErrorMessage = "Role must be User or Admin")]
        public string Role { get; set; } = "User";
    }

    // IN: change role
    public class UpdateRoleDto
    {
        [Required]
        [RegularExpression("User|Admin", ErrorMessage = "Role must be User or Admin")]
        public string Role { get; set; }
    }

    // IN: enable / disable
    public class UpdateStatusDto
    {
        public bool IsActive { get; set; }
    }

    // Result of an admin action (service -> controller)
    public enum AdminResult
    {
        Success,
        NotFound,
        NotAllowed
    }
}