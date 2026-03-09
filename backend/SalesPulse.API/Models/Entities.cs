using System.ComponentModel.DataAnnotations;

namespace SalesPulse.API.Models
{
    public class User
    {
        [Key]
        public Guid Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "Admin";
        public string? Avatar { get; set; }
        public string? Company { get; set; }
    }

    public class Customer
    {
        [Key]
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Company { get; set; } = string.Empty;
        public string Status { get; set; } = "Active"; // Active, Lead, Prospect, Churned
        public string LastContact { get; set; } = string.Empty;
    }

    public class Deal
    {
        [Key]
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public decimal Value { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string Stage { get; set; } = "Lead"; 
        public string Priority { get; set; } = "Medium";
        public string ExpectedCloseDate { get; set; } = string.Empty;
    }

    public class TaskItem
    {
        [Key]
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string DueDate { get; set; } = string.Empty;
        public string Priority { get; set; } = "Medium";
        public string Status { get; set; } = "Pending";
        public string AssignedTo { get; set; } = "Me";
    }

    public class Interaction
    {
        [Key]
        public Guid Id { get; set; }
        public Guid CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string Type { get; set; } = "Note"; // Call, Email, Meeting, Note
        public string Notes { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
    }

    public class Survey
    {
        [Key]
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Type { get; set; } = "NPS"; // NPS, CSAT, Market Research
        public int ResponseCount { get; set; }
        public string Status { get; set; } = "Draft"; // Active, Draft, Closed
        public string CreatedAt { get; set; } = string.Empty;
    }

    public class Campaign
    {
        [Key]
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Status { get; set; } = "Draft"; // Active, Draft, Completed, Scheduled
        public decimal Budget { get; set; }
        public string StartDate { get; set; } = string.Empty;
        public string EndDate { get; set; } = string.Empty;
        public int Reach { get; set; }
        public string Platform { get; set; } = "Email"; // Email, Social, Ads
    }

    // DTOs
    public class LoginDto
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }

    public class RegisterDto
    {
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Company { get; set; }
    }
}