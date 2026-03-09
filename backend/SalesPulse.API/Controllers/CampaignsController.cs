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
    public class CampaignsController : ControllerBase
    {
        private readonly SalesPulseDbContext _context;

        public CampaignsController(SalesPulseDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Campaign>>> GetCampaigns()
        {
            return await _context.Campaigns.OrderByDescending(c => c.StartDate).ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Campaign>> GetCampaign(Guid id)
        {
            var campaign = await _context.Campaigns.FindAsync(id);
            if (campaign == null) return NotFound();
            return campaign;
        }

        [HttpPost]
        public async Task<ActionResult<Campaign>> CreateCampaign(Campaign campaign)
        {
            campaign.Id = Guid.NewGuid();
            _context.Campaigns.Add(campaign);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetCampaign), new { id = campaign.Id }, campaign);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCampaign(Guid id, Campaign campaign)
        {
            if (id != campaign.Id) return BadRequest();
            _context.Entry(campaign).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Campaigns.Any(e => e.Id == id)) return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCampaign(Guid id)
        {
            var campaign = await _context.Campaigns.FindAsync(id);
            if (campaign == null) return NotFound();
            _context.Campaigns.Remove(campaign);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
