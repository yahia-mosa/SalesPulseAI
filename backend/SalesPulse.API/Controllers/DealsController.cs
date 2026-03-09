using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalesPulse.API.Data;
using SalesPulse.API.Models;

namespace SalesPulse.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DealsController : ControllerBase
    {
        private readonly SalesPulseDbContext _context;

        public DealsController(SalesPulseDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Deal>>> GetDeals()
        {
            return await _context.Deals.ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Deal>> CreateDeal(Deal deal)
        {
            if (deal.Id == Guid.Empty) deal.Id = Guid.NewGuid();
            _context.Deals.Add(deal);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetDeals), new { id = deal.Id }, deal);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDeal(Guid id, Deal deal)
        {
            if (id != deal.Id) return BadRequest();
            _context.Entry(deal).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return Ok(deal);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDeal(Guid id)
        {
            var deal = await _context.Deals.FindAsync(id);
            if (deal == null) return NotFound();
            _context.Deals.Remove(deal);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}