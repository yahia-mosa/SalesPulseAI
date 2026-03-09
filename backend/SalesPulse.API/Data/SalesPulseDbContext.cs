using Microsoft.EntityFrameworkCore;
using SalesPulse.API.Models;

namespace SalesPulse.API.Data
{
    public class SalesPulseDbContext : DbContext
    {
        public SalesPulseDbContext(DbContextOptions<SalesPulseDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Deal> Deals { get; set; }
        public DbSet<TaskItem> Tasks { get; set; }
        public DbSet<Interaction> Interactions { get; set; }
        public DbSet<Survey> Surveys { get; set; }
        public DbSet<Campaign> Campaigns { get; set; }
    }
}