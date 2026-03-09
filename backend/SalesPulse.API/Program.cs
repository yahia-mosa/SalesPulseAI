using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SalesPulse.API.Data;
using SalesPulse.API.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// DB Context
builder.Services.AddDbContext<SalesPulseDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        b => b.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

// Authentication
var jwtKey = builder.Configuration["Jwt:Key"] ?? "ThisIsASecretKeyForDevelopmentOnly12345!";
var key = Encoding.ASCII.GetBytes(jwtKey);

builder.Services.AddAuthentication(x =>
{
    x.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    x.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(x =>
{
    x.RequireHttpsMetadata = false;
    x.SaveToken = true;
    x.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = false,
        ValidateAudience = false
    };
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Auto-Migration & Seeding (Retry Policy)
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    var context = services.GetRequiredService<SalesPulseDbContext>();

    // Simple Retry Policy for Database Connection
    int maxRetries = 10;
    int delaySeconds = 3;
    
    for (int i = 0; i < maxRetries; i++)
    {
        try
        {
                context.Database.EnsureCreated();
                
                // Seeding Logic
                if (!context.Users.Any())
                {
                    context.Users.Add(new User
                    {
                        Id = Guid.NewGuid(),
                        FirstName = "Admin",
                        LastName = "User",
                        Email = "admin@salespulse.ai",
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                        Role = "Admin",
                        Company = "SalesPulse HQ"
                    });
                    context.SaveChanges();
                    logger.LogInformation("Seeding: Admin user created.");
                }
                
                if (!context.Customers.Any())
                {
                    context.Customers.AddRange(
                        new Customer { Id = Guid.NewGuid(), Name = "Alice Johnson", Email = "alice@techcorp.com", Phone = "555-0101", Company = "TechCorp", Status = "Active", LastContact = "2023-10-25" },
                        new Customer { Id = Guid.NewGuid(), Name = "Bob Smith", Email = "bob@logistics.com", Phone = "555-0102", Company = "Logistics Solutions", Status = "Lead", LastContact = "2023-10-24" }
                    );
                    context.SaveChanges();
                }

                if(!context.Deals.Any())
                {
                    context.Deals.Add(new Deal {
                        Id = Guid.NewGuid(),
                        Title = "Enterprise License",
                        Value = 25000,
                        CustomerName = "TechCorp",
                        Stage = "Negotiation",
                        Priority = "High",
                        ExpectedCloseDate = "2023-11-15"
                    });
                    context.SaveChanges();
                    logger.LogInformation("Seeding: Sample deals created.");
                }

                if (!context.Tasks.Any())
                {
                    context.Tasks.AddRange(
                        new TaskItem { Id = Guid.NewGuid(), Title = "Follow up with TechCorp", Description = "Send updated proposal", DueDate = "2024-03-01", Priority = "High", Status = "Pending", AssignedTo = "Me" },
                        new TaskItem { Id = Guid.NewGuid(), Title = "Update CRM entries", Description = "Log recent calls", DueDate = "2024-03-02", Priority = "Medium", Status = "Pending", AssignedTo = "Me" }
                    );
                    context.SaveChanges();
                }

                if (!context.Interactions.Any())
                {
                    var customer = context.Customers.FirstOrDefault();
                    if (customer != null)
                    {
                        context.Interactions.AddRange(
                            new Interaction { Id = Guid.NewGuid(), CustomerId = customer.Id, CustomerName = customer.Name, Type = "Call", Notes = "Discussed new contract terms", Date = "2023-11-20" },
                            new Interaction { Id = Guid.NewGuid(), CustomerId = customer.Id, CustomerName = customer.Name, Type = "Email", Notes = "Follow up on proposal", Date = "2023-11-21" }
                        );
                        context.SaveChanges();
                    }
                }

                if (!context.Surveys.Any())
                {
                    context.Surveys.AddRange(
                        new Survey { Id = Guid.NewGuid(), Title = "Q4 Product Feedback", Type = "NPS", ResponseCount = 45, Status = "Active", CreatedAt = "2023-11-01" },
                        new Survey { Id = Guid.NewGuid(), Title = "Customer Service Sat", Type = "CSAT", ResponseCount = 32, Status = "Active", CreatedAt = "2023-11-05" }
                    );
                    context.SaveChanges();
                }

                if (!context.Campaigns.Any())
                {
                    context.Campaigns.AddRange(
                        new Campaign { Id = Guid.NewGuid(), Name = "Holiday Special", Status = "Active", Budget = 5000, StartDate = "2023-12-01", EndDate = "2023-12-31", Reach = 15000, Platform = "Social" },
                        new Campaign { Id = Guid.NewGuid(), Name = "Spring Launch", Status = "Scheduled", Budget = 12000, StartDate = "2024-03-15", EndDate = "2024-04-15", Reach = 0, Platform = "Ads" }
                    );
                    context.SaveChanges();
                }

                logger.LogInformation("Database initialized and seeded successfully.");
                break; // Exit retry loop
        }
        catch (Exception ex)
        {
            logger.LogWarning($"Attempt {i + 1}/{maxRetries} failed to connect to DB: {ex.Message}. Retrying in {delaySeconds}s...");
            if (i == maxRetries - 1)
            {
                logger.LogError(ex, "Failed to initialize database after multiple attempts.");
            }
            else 
            {
                Thread.Sleep(delaySeconds * 1000);
            }
        }
    }
}

app.UseCors("AllowReactApp");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();