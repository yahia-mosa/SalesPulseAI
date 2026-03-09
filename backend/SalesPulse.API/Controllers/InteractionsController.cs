using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalesPulse.API.Data;
using SalesPulse.API.Models;
using Microsoft.AspNetCore.Authorization;

namespace SalesPulse.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class InteractionsController : ControllerBase
    {
        private readonly SalesPulseDbContext _context;

        public InteractionsController(SalesPulseDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Interaction>>> GetInteractions()
        {
            return await _context.Interactions.OrderByDescending(i => i.Date).ToListAsync();
        }

        [HttpGet("customer/{customerId}")]
        public async Task<ActionResult<IEnumerable<Interaction>>> GetCustomerInteractions(Guid customerId)
        {
            return await _context.Interactions
                .Where(i => i.CustomerId == customerId)
                .OrderByDescending(i => i.Date)
                .ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Interaction>> CreateInteraction(Interaction interaction)
        {
            interaction.Id = Guid.NewGuid();
            _context.Interactions.Add(interaction);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetInteractions), null, interaction);
        }
    }
}
